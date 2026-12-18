#ifndef AETHER_KERNEL_H
#define AETHER_KERNEL_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

/* Status codes for deterministic C-ABI dispatch */
#define AETHER_OK                  0
#define AETHER_ERR_NULL_PTR       -1
#define AETHER_ERR_MISSING_CTX    -2
#define AETHER_ERR_MISSING_AUTH   -3
#define AETHER_ERR_INVALID_COST   -4
#define AETHER_ERR_MISSING_HASH   -5
#define AETHER_ERR_MISSING_SYNC   -6
#define AETHER_ERR_BUFFER_SMALL   -7

/**
 * C-ABI Quad-Header + Sync envelope structure.
 * Matches Rust #[repr(C)], C++20 extern "C", and Python ctypes.Structure.
 */
typedef struct {
    const char* ctx_domain;   /* 𝚯_Ctx  */
    const char* auth_signer;  /* 𝚯_Auth */
    double      cost_cycles;  /* 𝚯_Cost */
    const char* hash_seal;    /* 𝚯_Hash */
    const char* sync_trigger; /* 𝚯_Sync */
} AetherHeaderFrame;

typedef struct {
    int32_t  status_code;
    uint64_t dispatch_ns;
    char     sha256_hex[65];
} AetherDispatchResult;

typedef struct {
    double x, y, z;
    double vx, vy, vz;
} AetherOrbitState;

/**
 * Computes RFC 6234 SHA-256 digest over arbitrary byte buffer.
 * out_hex must have capacity >= 65 bytes.
 */
void aether_sha256_hex(const uint8_t* data, size_t len, char* out_hex);

/**
 * Validates the 5-tuple AetherHeaderFrame contract, computes a canonical
 * SHA-256 seal of the frame fields, and measures real monotonic dispatch time.
 */
AetherDispatchResult aether_validate_and_dispatch(const AetherHeaderFrame* frame);

/**
 * Real bit-level spin-pair packing (4:1 ratio for 2-bit spinor states:
 * 00=empty, 01=+1/2, 10=-1/2, 11=paired (+1/2,-1/2)) from 1-byte-per-state
 * input into 4 states per byte. Returns packed byte count or negative error.
 */
int32_t aether_pack_spin_states(const uint8_t* in_states, size_t count,
                                uint8_t* out_packed, size_t out_cap);

int32_t aether_unpack_spin_states(const uint8_t* packed, size_t state_count,
                                  uint8_t* out_states, size_t out_cap);

/**
 * Deterministic fixed-point scaled-integer compound interest kernel
 * (10^4 scale for basis points, integer-only core loop avoiding float drift
 * in principal representation).
 */
double aether_fixed_compound_interest(uint64_t principal_cents,
                                      uint32_t rate_bp,
                                      uint32_t years);

/**
 * Symplectic Euler 3D orbital integration step (FORTRAN 77 TRAJ3D equivalent).
 */
int32_t aether_orbital_step(AetherOrbitState* state, double dt, uint32_t steps);

#ifdef __cplusplus
}
#endif

#endif /* AETHER_KERNEL_H */
