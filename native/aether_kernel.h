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
#define HELIX_ERR_BAD_INDEX       -8
#define HELIX_ERR_BAD_CRC         -9
#define HELIX_ERR_DIV_BY_ZERO     -10

/* HELIX PRIME 3333 constants */
#define HELIX_MODALITY_COUNT       33
#define HELIX_CELL33_MASK          0x1FFFFFFFFULL
#define HELIX_BODY28_MASK          0x0FFFFFFFULL
#define HELIX_Q16_SCALE            65536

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

typedef struct {
    uint64_t raw;
    uint8_t  modality_index; /* 0..32 */
    uint16_t prime;          /* P_33[modality_index] */
    uint16_t payload;        /* 0..65535 */
    uint8_t  tag;            /* 0..63 */
    uint8_t  crc5;           /* 0..31 */
    uint8_t  valid;          /* 1 if valid, 0 otherwise */
} HelixCell33Decoded;

/* RFC 6234 SHA-256 */
void aether_sha256_hex(const uint8_t* data, size_t len, char* out_hex);

/* 5-Tuple header validation and deterministic SHA-256 dispatch */
AetherDispatchResult aether_validate_and_dispatch(const AetherHeaderFrame* frame);

/* Real 2-bit spinor state packing (4 states per byte = 4:1 vs u8) */
int32_t aether_pack_spin_states(const uint8_t* in_states, size_t count,
                                uint8_t* out_packed, size_t out_cap);
int32_t aether_unpack_spin_states(const uint8_t* packed, size_t state_count,
                                  uint8_t* out_states, size_t out_cap);

/* Legacy numerical bridges */
double aether_fixed_compound_interest(uint64_t principal_cents,
                                      uint32_t rate_bp,
                                      uint32_t years);
int32_t aether_orbital_step(AetherOrbitState* state, double dt, uint32_t steps);

/* HELIX PRIME 3333 — P_33 subring & 33-bit Atomic Cell with CRC-5 (poly 0x05) */
uint16_t helix_p33_at(uint8_t index);
uint8_t  helix_crc5_28(uint32_t body28);
uint64_t helix_cell33_encode(uint8_t modality_index, uint16_t payload, uint8_t tag);
int32_t  helix_cell33_decode(uint64_t raw, HelixCell33Decoded* out);
int32_t  helix_cells33_pack(const uint64_t* cells, size_t count,
                            uint8_t* out_packed, size_t out_cap);
int32_t  helix_cells33_unpack(const uint8_t* packed, size_t cell_count,
                              uint64_t* out_cells, size_t out_cap);

/* HELIX PRIME 3333 — Deterministic Q16.16 fixed-point arithmetic (zero float) */
int32_t helix_q16_add(int32_t a, int32_t b);
int32_t helix_q16_sub(int32_t a, int32_t b);
int32_t helix_q16_mul(int32_t a, int32_t b);
int32_t helix_q16_div(int32_t a, int32_t b);

/* HELIX PRIME 3333 — Exact fixed-decimal compound interest (10^12 __int128, zero float) */
int32_t helix_decimal_compound_interest(uint64_t principal_cents,
                                        uint32_t rate_bp,
                                        uint32_t years,
                                        uint32_t out_decimals,
                                        char* out_buf,
                                        size_t out_cap);

#ifdef __cplusplus
}
#endif

#endif /* AETHER_KERNEL_H */
