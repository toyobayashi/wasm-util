include(../test.cmake)

find_program(WASM_OPT "wasm-opt")

test("issue11" "issue11.c" "")
