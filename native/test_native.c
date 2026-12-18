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

int main(void) {
    printf("=== AETHER-DSL Native C11 Micro-Kernel Verification ===\n");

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
        "", /* missing signer */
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
    for (size_t i = 0; i < N_STATES; ++i) {
        raw[i] = (uint8_t)(i % 4);
    }
    int32_t packed_bytes = aether_pack_spin_states(raw, N_STATES, packed, sizeof(packed));
    assert(packed_bytes == N_STATES / 4);
    int32_t unpacked_count = aether_unpack_spin_states(packed, N_STATES, unpacked, sizeof(unpacked));
    assert(unpacked_count == N_STATES);
    assert(memcmp(raw, unpacked, N_STATES) == 0);
    printf("[PASS] Bit-packed spinor codec round-trip: %d bytes -> %d bytes (exact 4.00:1 ratio)\n",
           N_STATES, packed_bytes);

    /* 5. Verify COBOL compound interest bridge */
    double accum = aether_fixed_compound_interest(500000000ULL, 525, 30); /* $5,000,000.00 @ 5.25% x 30y */
    assert(fabs(accum - 23207755.455) < 0.01);
    printf("[PASS] Legacy COBOL compound interest kernel: $%.2f\n", accum);

    /* 6. Verify FORTRAN 77 TRAJ3D orbital step kernel (10,000 steps) */
    AetherOrbitState orb = { 7000000.0, 0.0, 0.0, 0.0, 7500.0, 1000.0 };
    uint64_t t_orb0 = bench_ns();
    int32_t orb_rc = aether_orbital_step(&orb, 0.01, 10000);
    uint64_t t_orb1 = bench_ns();
    assert(orb_rc == AETHER_OK);
    printf("[PASS] Legacy FORTRAN TRAJ3D 10,000-step kernel: X=%.2f Y=%.2f Z=%.2f (elapsed=%.4f ms)\n",
           orb.x, orb.y, orb.z, (double)(t_orb1 - t_orb0) / 1e6);

    /* 7. Micro-benchmark 10,000 C-ABI frame validation dispatches */
    enum { ITERS = 10000 };
    uint64_t t0 = bench_ns();
    uint64_t checksum = 0;
    for (int i = 0; i < ITERS; ++i) {
        AetherDispatchResult r = aether_validate_and_dispatch(&valid_frame);
        checksum += (uint64_t)r.sha256_hex[0];
    }
    uint64_t t1 = bench_ns();
    double total_ms = (double)(t1 - t0) / 1e6;
    double mean_us = (double)(t1 - t0) / (double)ITERS / 1000.0;
    printf("[BENCH] %d C-ABI dispatches: total=%.3f ms | mean=%.3f us/dispatch (%.6f ms) | guard=%llu\n",
           ITERS, total_ms, mean_us, mean_us / 1000.0, (unsigned long long)checksum);

    return 0;
}
