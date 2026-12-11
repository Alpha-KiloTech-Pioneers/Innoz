def multiply(a, b):
    return a * b


if __name__ == "__main__":
    assert multiply(3, 4) == 12
    assert multiply(0, 5) == 0
    print("test_math.py OK: multiply(3, 4) =", multiply(3, 4))
