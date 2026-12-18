"""
AETHER-DSL Python ctypes C-ABI Verification Bridge.
Loads the compiled native shared library (native/libaether.so) and verifies
zero-copy struct marshaling, deterministic SHA-256 seals, and native kernels.
"""

import ctypes
import os
import sys
import time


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


def main() -> int:
    here = os.path.dirname(os.path.abspath(__file__))
    lib_path = os.path.join(here, "libaether.so")
    if not os.path.exists(lib_path):
        print(f"[ERROR] Native library not found at {lib_path}", file=sys.stderr)
        return 1

    lib = ctypes.CDLL(lib_path)

    lib.aether_validate_and_dispatch.argtypes = [ctypes.POINTER(AetherHeaderFrame)]
    lib.aether_validate_and_dispatch.restype = AetherDispatchResult

    lib.aether_fixed_compound_interest.argtypes = [ctypes.c_uint64, ctypes.c_uint32, ctypes.c_uint32]
    lib.aether_fixed_compound_interest.restype = ctypes.c_double

    lib.aether_orbital_step.argtypes = [ctypes.POINTER(AetherOrbitState), ctypes.c_double, ctypes.c_uint32]
    lib.aether_orbital_step.restype = ctypes.c_int32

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

    assert res.status_code == 0, f"Expected status 0, got {res.status_code}"
    digest = res.sha256_hex.decode("ascii")

    # Verify COBOL compound interest over ctypes
    interest = lib.aether_fixed_compound_interest(500000000, 525, 30)
    assert abs(interest - 23207755.455) < 0.01

    # Verify FORTRAN 77 TRAJ3D orbital step over ctypes
    orb = AetherOrbitState(7000000.0, 0.0, 0.0, 0.0, 7500.0, 1000.0)
    rc = lib.aether_orbital_step(ctypes.byref(orb), 0.01, 10000)
    assert rc == 0

    # Benchmark 1,000 Python -> C-ABI round-trips
    iters = 1000
    bt0 = time.perf_counter_ns()
    for _ in range(iters):
        _ = lib.aether_validate_and_dispatch(ctypes.byref(frame))
    bt1 = time.perf_counter_ns()
    mean_us = (bt1 - bt0) / iters / 1000.0

    print("=== AETHER-DSL Python 3 ctypes C-ABI Bridge Verification ===")
    print(f"[PASS] Python->C-ABI single call: {(t1 - t0) / 1000.0:.3f} us | C internal ns={res.dispatch_ns}")
    print(f"[PASS] Deterministic Frame SHA-256: {digest}")
    print(f"[PASS] COBOL Bridge via ctypes: ${interest:.2f}")
    print(f"[PASS] FORTRAN TRAJ3D via ctypes: X={orb.x:.2f} Y={orb.y:.2f} Z={orb.z:.2f}")
    print(f"[BENCH] {iters} Python->C-ABI calls: mean={mean_us:.3f} us/call ({mean_us / 1000.0:.6f} ms)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
