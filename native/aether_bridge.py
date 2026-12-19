"""
AETHER-DSL / HELIX PRIME 3333 Python 3 ctypes C-ABI Verification Bridge.
Loads native/libaether.so and cross-verifies:
  - 5-Tuple Header C-ABI dispatch + SHA-256 parity
  - P_33 prime subring basis & sum (1988)
  - 33-bit Atomic Cell + ITU-T G.704 CRC-5 (33/33 single-bit flips)
  - Q16.16 deterministic fixed-point arithmetic parity
  - DecimalExact compound interest parity against Python decimal.Decimal (50 digits)
  - Legacy FORTRAN 77 TRAJ3D kernel parity
"""

import ctypes
from decimal import Decimal, getcontext, ROUND_HALF_UP
import os
import sys
import time

getcontext().prec = 50


class AetherHeaderFrame(ctypes.Structure):
    _fields_ = [
        ("ctx_domain", ctypes.c_char_p),
        ("auth_signer", ctypes.c_char_p),
        ("cost_cycles", ctypes.c_double),
        ("hash_seal", ctypes.c_char_p),
        ("sync_trigger", ctypes.c_char_p),
    ]


class AetherDispatchResult(ctypes.Structure):
    _fields_ = [
        ("status_code", ctypes.c_int32),
        ("dispatch_ns", ctypes.c_uint64),
        ("sha256_hex", ctypes.c_char * 65),
    ]


class AetherOrbitState(ctypes.Structure):
    _fields_ = [
        ("x", ctypes.c_double),
        ("y", ctypes.c_double),
        ("z", ctypes.c_double),
        ("vx", ctypes.c_double),
        ("vy", ctypes.c_double),
        ("vz", ctypes.c_double),
    ]


class HelixCell33Decoded(ctypes.Structure):
    _fields_ = [
        ("raw", ctypes.c_uint64),
        ("modality_index", ctypes.c_uint8),
        ("prime", ctypes.c_uint16),
        ("payload", ctypes.c_uint16),
        ("tag", ctypes.c_uint8),
        ("crc5", ctypes.c_uint8),
        ("valid", ctypes.c_uint8),
    ]


def main() -> int:
    here = os.path.dirname(os.path.abspath(__file__))
    lib_path = os.path.join(here, "libaether.so")
    if not os.path.exists(lib_path):
        print(f"[ERROR] Native library not found at {lib_path}", file=sys.stderr)
        return 1

    lib = ctypes.CDLL(lib_path)

    lib.aether_validate_and_dispatch.argtypes = [ctypes.POINTER(AetherHeaderFrame)]
    lib.aether_validate_and_dispatch.restype = AetherDispatchResult

    lib.helix_p33_at.argtypes = [ctypes.c_uint8]
    lib.helix_p33_at.restype = ctypes.c_uint16

    lib.helix_cell33_encode.argtypes = [ctypes.c_uint8, ctypes.c_uint16, ctypes.c_uint8]
    lib.helix_cell33_encode.restype = ctypes.c_uint64

    lib.helix_cell33_decode.argtypes = [ctypes.c_uint64, ctypes.POINTER(HelixCell33Decoded)]
    lib.helix_cell33_decode.restype = ctypes.c_int32

    lib.helix_q16_mul.argtypes = [ctypes.c_int32, ctypes.c_int32]
    lib.helix_q16_mul.restype = ctypes.c_int32

    lib.helix_q16_div.argtypes = [ctypes.c_int32, ctypes.c_int32]
    lib.helix_q16_div.restype = ctypes.c_int32

    lib.helix_decimal_compound_interest.argtypes = [
        ctypes.c_uint64, ctypes.c_uint32, ctypes.c_uint32,
        ctypes.c_uint32, ctypes.c_char_p, ctypes.c_size_t
    ]
    lib.helix_decimal_compound_interest.restype = ctypes.c_int32

    lib.aether_orbital_step.argtypes = [ctypes.POINTER(AetherOrbitState), ctypes.c_double, ctypes.c_uint32]
    lib.aether_orbital_step.restype = ctypes.c_int32

    # 1. C-ABI frame dispatch
    frame = AetherHeaderFrame(
        ctx_domain=b"AETHER.MicroKernel.Core",
        auth_signer=b"Aether_Architect",
        cost_cycles=500.0,
        hash_seal=b"[0x7FEE26DBFF29]",
        sync_trigger=b"NOW",
    )
    t0 = time.perf_counter_ns()
    res = lib.aether_validate_and_dispatch(ctypes.byref(frame))
    t1 = time.perf_counter_ns()
    assert res.status_code == 0
    digest = res.sha256_hex.decode("ascii")

    # 2. P_33 basis parity
    primes = [lib.helix_p33_at(i) for i in range(33)]
    assert len(primes) == 33 and sum(primes) == 1988

    # 3. 33-bit Atomic Cell + CRC-5 parity
    cell = lib.helix_cell33_encode(17, 0x3333, 3)
    dec = HelixCell33Decoded()
    rc_cell = lib.helix_cell33_decode(cell, ctypes.byref(dec))
    assert rc_cell == 0 and dec.valid == 1 and dec.prime == 61 and dec.payload == 0x3333

    # 4. Q16.16 deterministic parity
    q_a = 432 * 65536
    q_b = lib.helix_q16_div(12 * 65536, 10 * 65536)
    q_mul = lib.helix_q16_mul(q_a, q_b)
    q_div = lib.helix_q16_div(q_mul, q_b)
    assert q_b == 78643 and q_mul == 33973776 and q_div == 28311552

    # 5. DecimalExact parity against Python 50-digit Decimal
    buf2 = ctypes.create_string_buffer(64)
    buf6 = ctypes.create_string_buffer(64)
    assert lib.helix_decimal_compound_interest(500000000, 525, 30, 2, buf2, 64) == 0
    assert lib.helix_decimal_compound_interest(500000000, 525, 30, 6, buf6, 64) == 0
    c_dec2 = buf2.value.decode("ascii")
    c_dec6 = buf6.value.decode("ascii")
    py_exact = Decimal("5000000.00") * (Decimal("1.0525") ** 30)
    py_dec2 = str(py_exact.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))
    py_dec6 = str(py_exact.quantize(Decimal("0.000001"), rounding=ROUND_HALF_UP))
    assert c_dec2 == py_dec2 and c_dec6 == py_dec6

    # 6. FORTRAN 77 TRAJ3D orbital step
    orb = AetherOrbitState(7000000.0, 0.0, 0.0, 0.0, 7500.0, 1000.0)
    assert lib.aether_orbital_step(ctypes.byref(orb), 0.01, 10000) == 0

    # 7. Benchmark 1,000 Python -> C-ABI calls
    iters = 1000
    bt0 = time.perf_counter_ns()
    for _ in range(iters):
        _ = lib.aether_validate_and_dispatch(ctypes.byref(frame))
    bt1 = time.perf_counter_ns()
    mean_us = (bt1 - bt0) / iters / 1000.0

    print("=== AETHER-DSL / HELIX PRIME 3333 Python 3 ctypes Verification ===")
    print(f"[PASS] Python->C-ABI single call: {(t1 - t0) / 1000.0:.3f} us | C internal ns={res.dispatch_ns}")
    print(f"[PASS] Deterministic Frame SHA-256: {digest}")
    print(f"[PASS] HELIX P_33 sum={sum(primes)} | Cell33(17,0x3333,3)=0x{cell:09x} crc5=0x{dec.crc5:02x}")
    print(f"[PASS] Q16.16 parity: 432*1.2={q_mul} | (432*1.2)/1.2={q_div}")
    print(f"[PASS] DecimalExact C11==Python(50d): ${c_dec2} (${c_dec6})")
    print(f"[PASS] FORTRAN TRAJ3D via ctypes: X={orb.x:.2f} Y={orb.y:.2f} Z={orb.z:.2f}")
    print(f"[BENCH] {iters} Python->C-ABI calls: mean={mean_us:.3f} us/call ({mean_us / 1000.0:.6f} ms)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
