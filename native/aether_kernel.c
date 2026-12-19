#define _POSIX_C_SOURCE 200809L
#include "aether_kernel.h"

#include <math.h>
#include <stdio.h>
#include <string.h>
#include <time.h>

/* =========================================================================
 * RFC 6234 SHA-256 Implementation (Zero External Dependencies)
 * ========================================================================= */
static const uint32_t K256[64] = {
    0x428a2f98u, 0x71374491u, 0xb5c0fbcfu, 0xe9b5dba5u,
    0x3956c25bu, 0x59f111f1u, 0x923f82a4u, 0xab1c5ed5u,
    0xd807aa98u, 0x12835b01u, 0x243185beu, 0x550c7dc3u,
    0x72be5d74u, 0x80deb1feu, 0x9bdc06a7u, 0xc19bf174u,
    0xe49b69c1u, 0xefbe4786u, 0x0fc19dc6u, 0x240ca1ccu,
    0x2de92c6fu, 0x4a7484aau, 0x5cb0a9dcu, 0x76f988dau,
    0x983e5152u, 0xa831c66du, 0xb00327c8u, 0xbf597fc7u,
    0xc6e00bf3u, 0xd5a79147u, 0x06ca6351u, 0x14292967u,
    0x27b70a85u, 0x2e1b2138u, 0x4d2c6dfcu, 0x53380d13u,
    0x650a7354u, 0x766a0abbu, 0x81c2c92eu, 0x92722c85u,
    0xa2bfe8a1u, 0xa81a664bu, 0xc24b8b70u, 0xc76c51a3u,
    0xd192e819u, 0xd6990624u, 0xf40e3585u, 0x106aa070u,
    0x19a4c116u, 0x1e376c08u, 0x2748774cu, 0x34b0bcb5u,
    0x391c0cb3u, 0x4ed8aa4au, 0x5b9cca4fu, 0x682e6ff3u,
    0x748f82eeu, 0x78a5636fu, 0x84c87814u, 0x8cc70208u,
    0x90befffau, 0xa4506cebu, 0xbef9a3f7u, 0xc67178f2u
};

static inline uint32_t rotr32(uint32_t x, uint32_t n) {
    return (x >> n) | (x << (32u - n));
}

typedef struct {
    uint32_t state[8];
    uint64_t bitlen;
    uint8_t  data[64];
    size_t   datalen;
} Sha256Ctx;

static void sha256_transform(Sha256Ctx* ctx, const uint8_t block[64]) {
    uint32_t m[64];
    for (int i = 0, j = 0; i < 16; ++i, j += 4) {
        m[i] = ((uint32_t)block[j] << 24) |
               ((uint32_t)block[j + 1] << 16) |
               ((uint32_t)block[j + 2] << 8) |
               ((uint32_t)block[j + 3]);
    }
    for (int i = 16; i < 64; ++i) {
        uint32_t s0 = rotr32(m[i - 15], 7) ^ rotr32(m[i - 15], 18) ^ (m[i - 15] >> 3);
        uint32_t s1 = rotr32(m[i - 2], 17) ^ rotr32(m[i - 2], 19) ^ (m[i - 2] >> 10);
        m[i] = m[i - 16] + s0 + m[i - 7] + s1;
    }

    uint32_t a = ctx->state[0];
    uint32_t b = ctx->state[1];
    uint32_t c = ctx->state[2];
    uint32_t d = ctx->state[3];
    uint32_t e = ctx->state[4];
    uint32_t f = ctx->state[5];
    uint32_t g = ctx->state[6];
    uint32_t h = ctx->state[7];

    for (int i = 0; i < 64; ++i) {
        uint32_t S1 = rotr32(e, 6) ^ rotr32(e, 11) ^ rotr32(e, 25);
        uint32_t ch = (e & f) ^ ((~e) & g);
        uint32_t temp1 = h + S1 + ch + K256[i] + m[i];
        uint32_t S0 = rotr32(a, 2) ^ rotr32(a, 13) ^ rotr32(a, 22);
        uint32_t maj = (a & b) ^ (a & c) ^ (b & c);
        uint32_t temp2 = S0 + maj;

        h = g; g = f; f = e; e = d + temp1;
        d = c; c = b; b = a; a = temp1 + temp2;
    }

    ctx->state[0] += a; ctx->state[1] += b; ctx->state[2] += c; ctx->state[3] += d;
    ctx->state[4] += e; ctx->state[5] += f; ctx->state[6] += g; ctx->state[7] += h;
}

static void sha256_init(Sha256Ctx* ctx) {
    ctx->datalen = 0;
    ctx->bitlen = 0;
    ctx->state[0] = 0x6a09e667u; ctx->state[1] = 0xbb67ae85u;
    ctx->state[2] = 0x3c6ef372u; ctx->state[3] = 0xa54ff53au;
    ctx->state[4] = 0x510e527fu; ctx->state[5] = 0x9b05688cu;
    ctx->state[6] = 0x1f83d9abu; ctx->state[7] = 0x5be0cd19u;
}

static void sha256_update(Sha256Ctx* ctx, const uint8_t* data, size_t len) {
    for (size_t i = 0; i < len; ++i) {
        ctx->data[ctx->datalen++] = data[i];
        if (ctx->datalen == 64) {
            sha256_transform(ctx, ctx->data);
            ctx->bitlen += 512;
            ctx->datalen = 0;
        }
    }
}

static void sha256_final(Sha256Ctx* ctx, uint8_t hash[32]) {
    size_t i = ctx->datalen;
    if (ctx->datalen < 56) {
        ctx->data[i++] = 0x80;
        while (i < 56) ctx->data[i++] = 0x00;
    } else {
        ctx->data[i++] = 0x80;
        while (i < 64) ctx->data[i++] = 0x00;
        sha256_transform(ctx, ctx->data);
        memset(ctx->data, 0, 56);
    }

    ctx->bitlen += ctx->datalen * 8;
    for (int k = 0; k < 8; ++k) {
        ctx->data[63 - k] = (uint8_t)(ctx->bitlen >> (k * 8));
    }
    sha256_transform(ctx, ctx->data);

    for (i = 0; i < 4; ++i) {
        hash[i]      = (ctx->state[0] >> (24 - i * 8)) & 0xffu;
        hash[i + 4]  = (ctx->state[1] >> (24 - i * 8)) & 0xffu;
        hash[i + 8]  = (ctx->state[2] >> (24 - i * 8)) & 0xffu;
        hash[i + 12] = (ctx->state[3] >> (24 - i * 8)) & 0xffu;
        hash[i + 16] = (ctx->state[4] >> (24 - i * 8)) & 0xffu;
        hash[i + 20] = (ctx->state[5] >> (24 - i * 8)) & 0xffu;
        hash[i + 24] = (ctx->state[6] >> (24 - i * 8)) & 0xffu;
        hash[i + 28] = (ctx->state[7] >> (24 - i * 8)) & 0xffu;
    }
}

void aether_sha256_hex(const uint8_t* data, size_t len, char* out_hex) {
    static const char hex_chars[] = "0123456789abcdef";
    uint8_t digest[32];
    Sha256Ctx ctx;
    sha256_init(&ctx);
    if (data && len > 0) {
        sha256_update(&ctx, data, len);
    }
    sha256_final(&ctx, digest);
    for (int i = 0; i < 32; ++i) {
        out_hex[i * 2]     = hex_chars[(digest[i] >> 4) & 0x0f];
        out_hex[i * 2 + 1] = hex_chars[digest[i] & 0x0f];
    }
    out_hex[64] = '\0';
}

/* =========================================================================
 * Monotonic Clock Helper
 * ========================================================================= */
static uint64_t now_monotonic_ns(void) {
    struct timespec ts;
    clock_gettime(CLOCK_MONOTONIC, &ts);
    return (uint64_t)ts.tv_sec * 1000000000ULL + (uint64_t)ts.tv_nsec;
}

/* =========================================================================
 * C-ABI Frame Verification & Dispatch
 * ========================================================================= */
AetherDispatchResult aether_validate_and_dispatch(const AetherHeaderFrame* frame) {
    uint64_t t0 = now_monotonic_ns();
    AetherDispatchResult res;
    memset(&res, 0, sizeof(res));

    if (!frame) {
        res.status_code = AETHER_ERR_NULL_PTR;
        res.dispatch_ns = now_monotonic_ns() - t0;
        return res;
    }
    if (!frame->ctx_domain || frame->ctx_domain[0] == '\0') {
        res.status_code = AETHER_ERR_MISSING_CTX;
        res.dispatch_ns = now_monotonic_ns() - t0;
        return res;
    }
    if (!frame->auth_signer || frame->auth_signer[0] == '\0') {
        res.status_code = AETHER_ERR_MISSING_AUTH;
        res.dispatch_ns = now_monotonic_ns() - t0;
        return res;
    }
    if (frame->cost_cycles <= 0.0 || isnan(frame->cost_cycles) || isinf(frame->cost_cycles)) {
        res.status_code = AETHER_ERR_INVALID_COST;
        res.dispatch_ns = now_monotonic_ns() - t0;
        return res;
    }
    if (!frame->hash_seal || frame->hash_seal[0] == '\0') {
        res.status_code = AETHER_ERR_MISSING_HASH;
        res.dispatch_ns = now_monotonic_ns() - t0;
        return res;
    }
    if (!frame->sync_trigger || frame->sync_trigger[0] == '\0') {
        res.status_code = AETHER_ERR_MISSING_SYNC;
        res.dispatch_ns = now_monotonic_ns() - t0;
        return res;
    }

    char canonical[1024];
    int n = snprintf(
        canonical,
        sizeof(canonical),
        "%s|%s|%.6f|%s|%s",
        frame->ctx_domain,
        frame->auth_signer,
        frame->cost_cycles,
        frame->hash_seal,
        frame->sync_trigger
    );
    size_t canon_len = (n > 0 && (size_t)n < sizeof(canonical)) ? (size_t)n : strlen(canonical);
    aether_sha256_hex((const uint8_t*)canonical, canon_len, res.sha256_hex);

    res.status_code = AETHER_OK;
    res.dispatch_ns = now_monotonic_ns() - t0;
    return res;
}

/* =========================================================================
 * Real 2-bit Spinor Bit-Packing Codec (4 states per byte = 4:1 ratio vs u8)
 * ========================================================================= */
int32_t aether_pack_spin_states(const uint8_t* in_states, size_t count,
                                uint8_t* out_packed, size_t out_cap) {
    if (!in_states || !out_packed) return AETHER_ERR_NULL_PTR;
    size_t needed = (count + 3) / 4;
    if (out_cap < needed) return AETHER_ERR_BUFFER_SMALL;

    memset(out_packed, 0, needed);
    for (size_t i = 0; i < count; ++i) {
        uint8_t sym = (uint8_t)(in_states[i] & 0x03u);
        size_t byte_idx = i >> 2;
        uint32_t shift = (uint32_t)((i & 0x03u) * 2u);
        out_packed[byte_idx] |= (uint8_t)(sym << shift);
    }
    return (int32_t)needed;
}

int32_t aether_unpack_spin_states(const uint8_t* packed, size_t state_count,
                                  uint8_t* out_states, size_t out_cap) {
    if (!packed || !out_states) return AETHER_ERR_NULL_PTR;
    if (out_cap < state_count) return AETHER_ERR_BUFFER_SMALL;

    for (size_t i = 0; i < state_count; ++i) {
        size_t byte_idx = i >> 2;
        uint32_t shift = (uint32_t)((i & 0x03u) * 2u);
        out_states[i] = (uint8_t)((packed[byte_idx] >> shift) & 0x03u);
    }
    return (int32_t)state_count;
}

/* =========================================================================
 * Legacy Financial Compound Interest (double reference)
 * ========================================================================= */
double aether_fixed_compound_interest(uint64_t principal_cents,
                                      uint32_t rate_bp,
                                      uint32_t years) {
    double principal = (double)principal_cents / 100.0;
    double rate = (double)rate_bp / 10000.0;
    double factor = 1.0;
    for (uint32_t y = 0; y < years; ++y) {
        factor *= (1.0 + rate);
    }
    return principal * factor;
}

/* =========================================================================
 * Legacy 3D Orbital Trajectory Solver Kernel (FORTRAN 77 TRAJ3D Bridge)
 * ========================================================================= */
int32_t aether_orbital_step(AetherOrbitState* state, double dt, uint32_t steps) {
    if (!state) return AETHER_ERR_NULL_PTR;
    const double GRAV = 3.986004418e14;
    for (uint32_t i = 0; i < steps; ++i) {
        double r2 = state->x * state->x + state->y * state->y + state->z * state->z;
        double r = sqrt(r2);
        double inv_r3 = (r > 0.0) ? (1.0 / (r2 * r)) : 0.0;
        double factor = GRAV * inv_r3 * dt;
        state->vx -= factor * state->x;
        state->vy -= factor * state->y;
        state->vz -= factor * state->z;
        state->x += state->vx * dt;
        state->y += state->vy * dt;
        state->z += state->vz * dt;
    }
    return AETHER_OK;
}

/* =========================================================================
 * HELIX PRIME 3333 — P_33 Basis, CRC-5, 33-bit Atomic Cell & Bitstream Pack
 * ========================================================================= */
static const uint16_t HELIX_P33[HELIX_MODALITY_COUNT] = {
    2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31,
    37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79,
    83, 89, 97, 101, 103, 107, 109, 113, 127, 131, 137
};

uint16_t helix_p33_at(uint8_t index) {
    if (index >= HELIX_MODALITY_COUNT) return 0;
    return HELIX_P33[index];
}

uint8_t helix_crc5_28(uint32_t body28) {
    uint8_t reg = 0;
    for (int bit = 27; bit >= 0; --bit) {
        uint8_t b = (uint8_t)((body28 >> bit) & 1u);
        uint8_t fb = (uint8_t)(((reg >> 4) & 1u) ^ b);
        reg = (uint8_t)((reg << 1) & 0x1fu);
        if (fb) {
            reg ^= 0x05u;
        }
    }
    return (uint8_t)(reg & 0x1fu);
}

uint64_t helix_cell33_encode(uint8_t modality_index, uint16_t payload, uint8_t tag) {
    if (modality_index >= HELIX_MODALITY_COUNT) return 0ULL;
    uint32_t body28 = (((uint32_t)(tag & 0x3fu)) << 22) |
                      (((uint32_t)payload) << 6) |
                      ((uint32_t)(modality_index & 0x3fu));
    uint8_t crc = helix_crc5_28(body28);
    return ((((uint64_t)crc) << 28) | ((uint64_t)body28)) & HELIX_CELL33_MASK;
}

int32_t helix_cell33_decode(uint64_t raw, HelixCell33Decoded* out) {
    if (!out) return AETHER_ERR_NULL_PTR;
    memset(out, 0, sizeof(*out));
    if (raw > HELIX_CELL33_MASK) return HELIX_ERR_BAD_CRC;

    uint32_t body28 = (uint32_t)(raw & HELIX_BODY28_MASK);
    uint8_t idx = (uint8_t)(body28 & 0x3fu);
    uint16_t payload = (uint16_t)((body28 >> 6) & 0xffffu);
    uint8_t tag = (uint8_t)((body28 >> 22) & 0x3fu);
    uint8_t crc = (uint8_t)((raw >> 28) & 0x1fu);
    uint8_t expected = helix_crc5_28(body28);

    out->raw = raw;
    out->modality_index = idx;
    out->prime = (idx < HELIX_MODALITY_COUNT) ? HELIX_P33[idx] : 0;
    out->payload = payload;
    out->tag = tag;
    out->crc5 = crc;

    if (idx >= HELIX_MODALITY_COUNT) return HELIX_ERR_BAD_INDEX;
    if (crc != expected) return HELIX_ERR_BAD_CRC;

    out->valid = 1;
    return AETHER_OK;
}

int32_t helix_cells33_pack(const uint64_t* cells, size_t count,
                           uint8_t* out_packed, size_t out_cap) {
    if (!cells || !out_packed) return AETHER_ERR_NULL_PTR;
    size_t needed = (count * 33 + 7) / 8;
    if (out_cap < needed) return AETHER_ERR_BUFFER_SMALL;
    memset(out_packed, 0, needed);

    size_t bit_pos = 0;
    for (size_t i = 0; i < count; ++i) {
        uint64_t val = cells[i] & HELIX_CELL33_MASK;
        for (int b = 0; b < 33; ++b) {
            if ((val >> b) & 1ULL) {
                out_packed[bit_pos >> 3] |= (uint8_t)(1u << (bit_pos & 7u));
            }
            ++bit_pos;
        }
    }
    return (int32_t)needed;
}

int32_t helix_cells33_unpack(const uint8_t* packed, size_t cell_count,
                             uint64_t* out_cells, size_t out_cap) {
    if (!packed || !out_cells) return AETHER_ERR_NULL_PTR;
    if (out_cap < cell_count) return AETHER_ERR_BUFFER_SMALL;

    size_t bit_pos = 0;
    for (size_t i = 0; i < cell_count; ++i) {
        uint64_t val = 0ULL;
        for (int b = 0; b < 33; ++b) {
            if ((packed[bit_pos >> 3] >> (bit_pos & 7u)) & 1u) {
                val |= (1ULL << b);
            }
            ++bit_pos;
        }
        out_cells[i] = val;
    }
    return (int32_t)cell_count;
}

/* =========================================================================
 * HELIX PRIME 3333 — Deterministic Q16.16 Fixed-Point Arithmetic
 * ========================================================================= */
int32_t helix_q16_add(int32_t a, int32_t b) {
    return (int32_t)((uint32_t)a + (uint32_t)b);
}

int32_t helix_q16_sub(int32_t a, int32_t b) {
    return (int32_t)((uint32_t)a - (uint32_t)b);
}

int32_t helix_q16_mul(int32_t a, int32_t b) {
    int64_t prod = (int64_t)a * (int64_t)b;
    int64_t rounded = (prod >= 0)
        ? ((prod + 32768) / HELIX_Q16_SCALE)
        : -(((-prod) + 32768) / HELIX_Q16_SCALE);
    return (int32_t)rounded;
}

int32_t helix_q16_div(int32_t a, int32_t b) {
    if (b == 0) return 0;
    int64_t num = (int64_t)a * HELIX_Q16_SCALE;
    int64_t abs_num = (num < 0) ? -num : num;
    int64_t abs_den = (b < 0) ? -(int64_t)b : (int64_t)b;
    int64_t q = (abs_num + abs_den / 2) / abs_den;
    int neg = ((num < 0) != (b < 0));
    return (int32_t)(neg ? -q : q);
}

/* =========================================================================
 * HELIX PRIME 3333 — Exact Fixed-Decimal Compound Interest (10^12 __int128)
 * Zero IEEE-754 floating-point instructions used anywhere in this function.
 * ========================================================================= */
static uint64_t pow10_u64(uint32_t exp) {
    uint64_t r = 1ULL;
    for (uint32_t i = 0; i < exp; ++i) r *= 10ULL;
    return r;
}

int32_t helix_decimal_compound_interest(uint64_t principal_cents,
                                        uint32_t rate_bp,
                                        uint32_t years,
                                        uint32_t out_decimals,
                                        char* out_buf,
                                        size_t out_cap) {
    if (!out_buf || out_cap < 32) return AETHER_ERR_BUFFER_SMALL;
    __extension__ typedef unsigned __int128 u128;
    const u128 SCALE = (u128)1000000000000000000ULL; /* 10^18 exact parity with TS BigInt */
    if (out_decimals > 18) out_decimals = 18;
    u128 total = (u128)principal_cents * (SCALE / 100ULL);
    const u128 num_factor = (u128)(10000u + rate_bp);
    for (uint32_t y = 0; y < years; ++y) {
        total = (total * num_factor + 5000ULL) / 10000ULL;
    }

    u128 drop = (u128)pow10_u64(18u - out_decimals);
    u128 rounded = (out_decimals == 18u) ? total : ((total + drop / 2ULL) / drop);
    uint64_t out_scale = pow10_u64(out_decimals);
    uint64_t int_part = (uint64_t)(rounded / (u128)out_scale);
    uint64_t frac_part = (uint64_t)(rounded % (u128)out_scale);

    int written = 0;
    if (out_decimals == 0) {
        written = snprintf(out_buf, out_cap, "%llu", (unsigned long long)int_part);
    } else {
        written = snprintf(out_buf, out_cap, "%llu.%0*llu",
                           (unsigned long long)int_part,
                           (int)out_decimals,
                           (unsigned long long)frac_part);
    }
    return (written > 0 && (size_t)written < out_cap) ? AETHER_OK : AETHER_ERR_BUFFER_SMALL;
}
