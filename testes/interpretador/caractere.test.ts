import { AvaliadorSintatico } from '../../fontes/avaliador-sintatico';
import { Interpretador } from '../../fontes/interpretador';
import { Lexador } from '../../fontes/lexador';

/**
 * Tipo `caractere`: um único caractere entre aspas simples (issue #1537).
 */
describe('Tipo caractere (issue #1537)', () => {
    const executar = async (codigo: string[]) => {
        const saidas: string[] = [];
        const interpretador = new Interpretador(
            process.cwd(),
            false,
            (texto: string) => saidas.push(texto),
            (texto: string) => saidas.push(texto)
        );
        const retornoAvaliadorSintatico = await new AvaliadorSintatico().analisar(
            new Lexador().mapear(codigo, -1),
            -1
        );
        const retornoInterpretador = await interpretador.interpretar(
            retornoAvaliadorSintatico.declaracoes
        );
        return {
            errosSintaticos: retornoAvaliadorSintatico.erros.map((erro) => erro.message),
            erros: retornoInterpretador.erros.map((erro) => erro.erroInterno?.mensagem ?? String(erro.erroInterno)),
            saidas,
        };
    };

    describe('Sucesso', () => {
        it.each([
            [
                'literais',
                [
                    "escreva(tipo de 'a')",
                    'escreva(tipo de "a")',
                    "escreva(tipo de 'ab')",
                    "escreva(tipo de '')",
                    "escreva(tipo de '\\n')",
                    "escreva(tipo de '\\'')",
                    "escreva('a')",
                ],
                ['caractere', 'texto', 'texto', 'texto', 'caractere', 'caractere', 'a'],
            ],
            [
                'comparações com texto',
                [
                    "escreva('a' == \"a\", \"a\" == 'a', 'a' == 'a', 'a' != 'b', 'a' == \"ab\")",
                    "escreva('a' < 'b', 'b' > \"a\", 'a' <= 'a')",
                ],
                ['verdadeiro verdadeiro verdadeiro verdadeiro falso', 'verdadeiro verdadeiro verdadeiro'],
            ],
            [
                'concatenação resulta em texto',
                [
                    "var c = 'a' + 'b'",
                    'escreva(c, tipo de c)',
                    "escreva('a' + \"bc\", \"x\" + 'y', 'a' + 1)",
                    "var t = 'a'",
                    't += \'b\'',
                    'escreva(t, tipo de t)',
                ],
                ['ab texto', 'abc xy a1', 'ab texto'],
            ],
            [
                'acesso por índice e iteração em texto',
                [
                    'var t = "abc"',
                    'escreva(t[0], tipo de t[0], t[-1])',
                    'escreva(tipo de t[0:1])',
                    'para cada c em "ab" { escreva(c, tipo de c) }',
                    "escreva(t[0] == 'a')",
                ],
                ['a caractere c', 'texto', 'a caractere', 'b caractere', 'verdadeiro'],
            ],
            [
                'variável com tipo caractere',
                [
                    "var c: caractere = 'a'",
                    'escreva(c, tipo de c)',
                    'var d: caractere = "b"',
                    'escreva(d, tipo de d)',
                    'd = "x"',
                    'escreva(d, tipo de d)',
                    "var cn: caractere? = 'a'",
                    'cn = nulo',
                    'escreva(cn)',
                ],
                ['a caractere', 'b caractere', 'x caractere', 'nulo'],
            ],
            [
                'caractere onde se espera texto',
                [
                    "var t: texto = 'a'",
                    'escreva(t, tipo de t)',
                    'funcao f(x: texto) { retorna tipo de x }',
                    "escreva(f('a'))",
                ],
                ['a texto', 'texto'],
            ],
            [
                'argumentos e retornos do tipo caractere',
                [
                    'funcao f(c: caractere): caractere { retorna c }',
                    "escreva(f('a'), tipo de f('a'))",
                    'escreva(f("b"), tipo de f("b"))',
                ],
                ['a caractere', 'b caractere'],
            ],
            [
                'vetores de caracteres',
                [
                    "var v = ['a', 'b']",
                    'escreva(tipo de v, v)',
                    "var w: caractere[] = ['x', 'y']",
                    'escreva(w.juntar(""))',
                    "escreva(['c', 'a', 'b'].ordenar())",
                    "escreva(['a', 'b'].inclui('a'), [\"a\", \"b\"].inclui('a'), ['a'].inclui(\"a\"))",
                ],
                ["caractere[] ['a', 'b']", 'xy', "['a', 'b', 'c']", 'verdadeiro verdadeiro verdadeiro'],
            ],
            [
                'primitivas de texto',
                [
                    "escreva('a'.maiusculo())",
                    "escreva(\"abc\".inclui('b'), \"a,b\".dividir(','), \"abc\".encontrar('c'))",
                    "escreva('a'.tamanho(), tamanho('a'))",
                ],
                ['A', 'verdadeiro ["a", "b"] 2', '1 1'],
            ],
            [
                'pertencimento',
                ["escreva('a' em \"abc\", 'a' em ['a'], 'z' em \"abc\", 'a' em {\"a\": 1})"],
                ['verdadeiro verdadeiro falso verdadeiro'],
            ],
            [
                'chaves de dicionário',
                [
                    'var d = { "a": 1 }',
                    "escreva(d['a'])",
                    "d['b'] = 2",
                    'escreva(d["b"])',
                    "var outro = { 'c': 3 }",
                    'escreva(outro["c"], outro.chaves())',
                ],
                ['1', '2', '3 ["c"]'],
            ],
            [
                'conversões',
                [
                    "var t = texto('a')",
                    'escreva(t, tipo de t)',
                    'var c = caractere("b")',
                    'escreva(c, tipo de c)',
                    "escreva(tipo de caractere('z'))",
                ],
                ['a texto', 'b caractere', 'caractere'],
            ],
            [
                'escolha',
                [
                    "escolha 'a' { caso \"a\": escreva(\"texto\") padrao: escreva(\"não\") }",
                    "escolha \"abc\"[1] { caso 'b': escreva(\"caractere\") padrao: escreva(\"não\") }",
                ],
                ['texto', 'caractere'],
            ],
            [
                'interpolação e escrita em estruturas',
                [
                    "var c = 'a'",
                    'escreva("c = ${c}")',
                    "escreva(('a', 1))",
                    "escreva({ \"k\": 'a' })",
                ],
                ['c = a', "('a', 1)", '{"k": "a"}'],
            ],
            [
                'clonar mantém o tipo',
                ["escreva(tipo de clonar('a'))"],
                ['caractere'],
            ],
        ])('%s', async (_descricao: string, codigo: string[], saidasEsperadas: string[]) => {
            const resultado = await executar(codigo);
            expect(resultado.errosSintaticos).toEqual([]);
            expect(resultado.erros).toEqual([]);
            expect(resultado.saidas).toEqual(saidasEsperadas);
        });
    });

    describe('Erros', () => {
        it.each([
            [
                'variável caractere recebe texto de mais de uma letra',
                ['var c: caractere = "ab"'],
                "Variável 'c' é do tipo 'caractere' e não pode receber um valor do tipo 'texto'.",
            ],
            [
                'variável caractere recebe número',
                ["var c: caractere = 'a'", 'c = 1'],
                "Variável 'c' é do tipo 'caractere' e não pode receber um valor do tipo 'número'.",
            ],
            [
                'atribuição de texto de mais de uma letra',
                ["var c: caractere = 'a'", 'c = "ab"'],
                "Variável 'c' é do tipo 'caractere' e não pode receber um valor do tipo 'texto'.",
            ],
            [
                'argumento caractere recebe texto de mais de uma letra',
                ['funcao f(c: caractere) { retorna c }', 'f("ab")'],
                "O argumento 'c' da função 'f' é do tipo 'caractere' e não pode receber um valor do tipo 'texto'.",
            ],
            [
                'vetor de caracteres com texto',
                ["var v: caractere[] = ['a', \"bc\"]"],
                "Elementos de 'v' devem ser do tipo 'caractere', e não 'texto' (posição 1).",
            ],
            [
                'conversão de texto de mais de uma letra',
                ['caractere("ab")'],
                "Não é possível converter o texto 'ab' para caractere: o texto deve ter exatamente um caractere.",
            ],
        ])('%s', async (_descricao: string, codigo: string[], mensagem: string) => {
            const resultado = await executar(codigo);
            expect(resultado.errosSintaticos).toEqual([]);
            expect(resultado.erros).toEqual([mensagem]);
        });
    });
});
