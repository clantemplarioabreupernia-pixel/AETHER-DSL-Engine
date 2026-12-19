#define _POSIX_C_SOURCE 200809L
#include "aether_kernel.h"

#include <assert.h>
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

static uint64_t bench_ns(void) {
    struct timespec ts;
    clock_gettime(CLOCK_MONOTONIC, &ts);
    return (uint64_t)ts.tv_sec * 1000000000ULL + (uint64_t)ts.tv_nsec;
}

static int is_prime_u16(uint16_t n) {
    if (n < 2) return 0;
    if (n == 2) return 1;
    if ((n % 2) == 0) return 0;
    for (uint32_t d = 3; d * d <= n; d += 2) {
        if ((n % d) == 0) return 0;
    }
    return 1;
}

int main(void) {
    printf("=== AETHER-DSL / HELIX PRIME 3333 Native C11 Verification ===\n");

    /* 1. Verify RFC 6234 SHA-256 test vector ("abc") */
    char abc_hex[65];
    aether_sha256_hex((const uint8_t*)"abc", 3, abc_hex);
    assert(strcmp(abc_hex, "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad") == 0);
    printf("[PASS] SHA-256 RFC 6234 vector ('abc'): %s\n", abc_hex);

    /* 2. Verify valid 5-tuple frame dispatch */
    AetherHeaderFrame valid_frame = {
        "AETHER.MicroKernel.Core",
        "Aether_Architect",
        500.0,
        "[0x7FEE26DBFF29]",
        "NOW"
    };
    AetherDispatchResult r_ok = aether_validate_and_dispatch(&valid_frame);
    assert(r_ok.status_code == AETHER_OK);
    printf("[PASS] Frame Dispatch OK | sha256=%s | single_call_ns=%llu\n",
           r_ok.sha256_hex, (unsigned long long)r_ok.dispatch_ns);

    /* 3. Verify fail-closed header enforcement */
    AetherHeaderFrame bad_frame = {
        "AETHER.MicroKernel.Core",
        "",
        500.0,
        "[0x7FEE26DBFF29]",
        "NOW"
    };
    AetherDispatchResult r_err = aether_validate_and_dispatch(&bad_frame);
    assert(r_err.status_code == AETHER_ERR_MISSING_AUTH);
    printf("[PASS] Fail-closed header check caught missing auth (code=%d)\n", r_err.status_code);

    /* 4. Verify real 4:1 bit-packing round-trip over 1024 spinor states */
    enum { N_STATES = 1024 };
    uint8_t raw[N_STATES];
    uint8_t packed[N_STATES / 4];
    uint8_t unpacked[N_STATES];
    for (size_t i = 0; i < N_STATES; ++i) raw[i] = (uint8_t)(i % 4);
    int32_t packed_bytes = aether_pack_spin_states(raw, N_STATES, packed, sizeof(packed));
    assert(packed_bytes == N_STATES / 4);
    assert(aether_unpack_spin_states(packed, N_STATES, unpacked, sizeof(unpacked)) == N_STATES);
    assert(memcmp(raw, unpacked, N_STATES) == 0);
    printf("[PASS] Bit-packed 2-bit codec round-trip: %d B -> %d B (exact 4.00:1 ratio)\n",
           N_STATES, packed_bytes);

    /* 5. Verify HELIX P_33 subring (33 primes, sum = 1988) */
    uint32_t p_sum = 0;
    for (uint8_t i = 0; i < HELIX_MODALITY_COUNT; ++i) {
        uint16_t p = helix_p33_at(i);
        assert(is_prime_u16(p));
        p_sum += p;
    }
    assert(p_sum == 1988u);
    assert(helix_p33_at(0) == 2u && helix_p33_at(32) == 137u && helix_p33_at(33) == 0u);
    printf("[PASS] HELIX P_33 basis verified: count=33, p[0]=2, p[32]=137, sum=%u\n", p_sum);

    /* 6. Verify 33-bit Atomic Cell + exhaustive 33/33 single-bit error detection via CRC-5 */
    uint64_t sample_cell = helix_cell33_encode(17, 0x3333u, 3); /* DISPATCH, payload=0x3333, tag=3 */
    HelixCell33Decoded dec;
    assert(helix_cell33_decode(sample_cell, &dec) == AETHER_OK && dec.valid == 1);
    assert(dec.modality_index == 17 && dec.prime == 61 && dec.payload == 0x3333u && dec.tag == 3);
    int detected_flips = 0;
    for (int bit = 0; bit < 33; ++bit) {
        uint64_t corrupted = sample_cell ^ (1ULL << bit);
        HelixCell33Decoded bad_dec;
        if (helix_cell33_decode(corrupted, &bad_dec) != AETHER_OK) {
            ++detected_flips;
        }
    }
    assert(detected_flips == 33);
    printf("[PASS] HelixCell33 encode/decode: raw=0x%09llx crc5=0x%02x | single-bit errors caught=%d/33\n",
           (unsigned long long)sample_cell, (unsigned)dec.crc5, detected_flips);

    /* 7. Verify tight 33-bit bitstream packing over 33 cells (1089 bits -> 137 bytes vs 264 bytes) */
    uint64_t cell_stream[33];
    uint64_t cell_restored[33];
    uint8_t cell_packed[200];
    for (uint8_t i = 0; i < 33; ++i) {
        cell_stream[i] = helix_cell33_encode(i, (uint16_t)(i * 137u), (uint8_t)((i % 4) + 1));
    }
    int32_t cell_bytes = helix_cells33_pack(cell_stream, 33, cell_packed, sizeof(cell_packed));
    assert(cell_bytes == 137);
    assert(helix_cells33_unpack(cell_packed, 33, cell_restored, 33) == 33);
    assert(memcmp(cell_stream, cell_restored, sizeof(cell_stream)) == 0);
    printf("[PASS] HelixCell33 packed stream: 33 cells (264 B u64 -> %d B packed, %.3f:1)\n",
           cell_bytes, 264.0 / (double)cell_bytes);

    /* 8. Verify Q16.16 fixed-point arithmetic (zero IEEE-754) */
    int32_t q_a = helix_q16_div(432 * HELIX_Q16_SCALE, 1 * HELIX_Q16_SCALE); /* 432.0 = 28311552 */
    int32_t q_b = helix_q16_div(12 * HELIX_Q16_SCALE, 10 * HELIX_Q16_SCALE); /* round(1.2*65536) = 78643 */
    int32_t q_mul = helix_q16_mul(q_a, q_b); /* 432 * 78643 = 33973776 (518.3987) */
    int32_t q_div = helix_q16_div(q_mul, q_b); /* returns exact 432.0000 = 28311552 */
    assert(q_b == 78643);
    assert(q_mul == 33973776);
    assert(q_div == 28311552);
    printf("[PASS] Q16.16 deterministic ops: q(1.2)=%d | 432*q(1.2)=%d | div=%d\n", q_b, q_mul, q_div);

    /* 9. Verify exact __int128 fixed-decimal compound interest (zero float) */
    char dec2[64], dec6[64];
    assert(helix_decimal_compound_interest(500000000ULL, 525, 30, 2, dec2, sizeof(dec2)) == AETHER_OK);
    assert(helix_decimal_compound_interest(500000000ULL, 525, 30, 6, dec6, sizeof(dec6)) == AETHER_OK);
    assert(strcmp(dec2, "23207755.46") == 0);
    assert(strcmp(dec6, "23207755.455041") == 0);
    printf("[PASS] DecimalExact (__int128 10^18, 0 float) compound interest: $%s ($%s)\n", dec2, dec6);

    /* 10. Verify FORTRAN 77 TRAJ3D orbital step kernel (10,000 steps) */
    AetherOrbitState orb = { 7000000.0, 0.0, 0.0, 0.0, 7500.0, 1000.0 };
    uint64_t t_orb0 = bench_ns();
    assert(aether_orbital_step(&orb, 0.01, 10000) == AETHER_OK);
    uint64_t t_orb1 = bench_ns();
    printf("[PASS] Legacy FORTRAN TRAJ3D 10,000-step kernel: X=%.2f Y=%.2f Z=%.2f (elapsed=%.4f ms)\n",
           orb.x, orb.y, orb.z, (double)(t_orb1 - t_orb0) / 1e6);

    /* 11. Benchmarks */
    enum { ITERS = 10000, CELL_ITERS = 100000 };
    uint64_t t0 = bench_ns();
    uint64_t checksum = 0;
    for (int i = 0; i < ITERS; ++i) {
        AetherDispatchResult r = aether_validate_and_dispatch(&valid_frame);
        checksum += (uint64_t)r.sha256_hex[0];
    }
    uint64_t t1 = bench_ns();
    double mean_us = (double)(t1 - t0) / (double)ITERS / 1000.0;
    printf("[BENCH] %d C-ABI SHA-256 dispatches: total=%.3f ms | mean=%.3f us/dispatch | guard=%llu\n",
           ITERS, (double)(t1 - t0) / 1e6, mean_us, (unsigned long long)checksum);

    uint64_t ct0 = bench_ns();
    uint64_t cguard = 0;
    for (int i = 0; i < CELL_ITERS; ++i) {
        uint64_t c = helix_cell33_encode((uint8_t)(i % 33), (uint16_t)(i & 0xffffu), 3);
        HelixCell33Decoded d;
        if (helix_cell33_decode(c, &d) == AETHER_OK) cguard += d.prime;
    }
    uint64_t ct1 = bench_ns();
    double cmean_ns = (double)(ct1 - ct0) / (double)CELL_ITERS;
    printf("[BENCH] %d HelixCell33 encode+decode+CRC5: total=%.3f ms | mean=%.1f ns/cell | guard=%llu\n",
           CELL_ITERS, (double)(ct1 - ct0) / 1e6, cmean_ns, (unsigned long long)cguard);

    return 0;
}
