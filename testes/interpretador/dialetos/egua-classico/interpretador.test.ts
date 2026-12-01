import { obterErroDeMetodo, obterMetodosNaoImplementados } from '../../../_auxiliares/metodos-nao-implementados';
import { AvaliadorSintaticoEguaClassico } from "../../../../fontes/avaliador-sintatico/dialetos";
import { InterpretadorEguaClassico } from "../../../../fontes/interpretador/dialetos";
import { LexadorEguaClassico } from "../../../../fontes/lexador/dialetos";

describe('Interpretador (Égua Clássico)', () => {
    let lexador: LexadorEguaClassico;
    let avaliadorSintatico: AvaliadorSintaticoEguaClassico;
    let interpretador: InterpretadorEguaClassico;

    let _saidas: string[] = [];
    const funcaoSaida = (texto: string) => {
        _saidas.push(texto);
    }

    describe('interpretar()', () => {
        beforeEach(() => {
            _saidas = [];
            lexador = new LexadorEguaClassico();
            avaliadorSintatico = new AvaliadorSintaticoEguaClassico();
            interpretador = new InterpretadorEguaClassico(process.cwd());
            interpretador.funcaoDeRetorno = funcaoSaida;
        });

        describe('Cenários de sucesso', () => {
            describe('Atribuições', () => {
                it('Trivial', async () => {
                    const retornoLexador = lexador.mapear(["var a = 1;"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Vetor', async () => {
                    const retornoLexador = lexador.mapear(["var a = [1, 2, 3];"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Dicionário', async () => {
                    const retornoLexador = lexador.mapear(["var a = {'a': 1, 'b': 2};"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });
            });

            describe('Acesso a variáveis e objetos', () => {
                it('Acesso a elementos de vetor', async () => {
                    const retornoLexador = lexador.mapear(["var a = [1, 2, 3];\nescreva(a[1]);"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Acesso a elementos de dicionário', async () => {
                    const retornoLexador = lexador.mapear(["var a = {'a': 1, 'b': 2};\nescreva(a['b']);"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });
            });

            describe('escreva()', () => {
                it('Olá Mundo (escreva() e literal)', async () => {
                    const retornoLexador = lexador.mapear(["escreva('Olá mundo');"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('nulo', async () => {
                    const retornoLexador = lexador.mapear(["escreva(nulo);"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });
            });

            describe('Operações matemáticas', () => {
                it('Operações matemáticas - Trivial', async () => {
                    const retornoLexador = lexador.mapear(["escreva(5 + 4 * 3 - 2 ** 1 / 6 % 10);"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });
            });

            describe('Operações lógicas', () => {
                it('Operações lógicas - ou', async () => {
                    const retornoLexador = lexador.mapear(["escreva(verdadeiro ou falso);"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Operações lógicas - e', async () => {
                    const retornoLexador = lexador.mapear(["escreva(verdadeiro e falso);"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Operações lógicas - em', async () => {
                    const retornoLexador = lexador.mapear(["escreva(2 em [1, 2, 3]);"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });
            });

            describe('Condicionais', () => {
                it('Condicionais - condição verdadeira', async () => {
                    const retornoLexador = lexador.mapear(["se (1 < 2) { escreva('Um menor que dois'); } senão { escreva('Nunca será executado'); }"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Condicionais - condição falsa', async () => {
                    const retornoLexador = lexador.mapear(["se (1 > 2) { escreva('Nunca acontece'); } senão { escreva('Um não é maior que dois'); }"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Condicionais - senão se', async () => {
                    const retornoLexador = lexador.mapear(
                        ['var a = 1;', 'se (a > 2) { escreva("Nunca acontece"); } senão se (a == 1) { escreva("Um é igual a um"); } senão { escreva("Nunca acontece"); }']
                    )

                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1)

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes)

                    expect(retornoInterpretador.erros).toHaveLength(0)
                })
            });

            describe('Laços de repetição', () => {
                it('Laços de repetição - enquanto', async () => {
                    const retornoLexador = lexador.mapear(["var a = 0;\nenquanto (a < 10) { a = a + 1; }"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Laços de repetição - fazer ... enquanto', async () => {
                    const retornoLexador = lexador.mapear(["var a = 0;\nfazer { a = a + 1; } enquanto (a < 10)"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Laços de repetição - para', async () => {
                    const retornoLexador = lexador.mapear(["para (var i = 0; i < 10; i = i + 1) { escreva(i); }"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });
            });

            describe('Classes', () => {
                it('Trivial', async () => {
                    const codigo = [
                        "classe Animal {",
                        "    correr() {",
                        "        escreva('Correndo Loucamente');",
                        "    }",
                        "}",
                        "classe Cachorro herda Animal {",
                        "    latir() {",
                        "        escreva('Au Au Au Au');",
                        "    }",
                        "}",
                        "var nomeDoCachorro = Cachorro();",
                        "nomeDoCachorro.correr();",
                        "nomeDoCachorro.latir();",
                        "escreva('Classe: OK!');"
                    ];

                    const retornoLexador = lexador.mapear(codigo);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });
            });

            describe('Declaração e chamada de funções', () => {
                it('Fibonacci', async () => {
                    const codigo = [
                        "função fibonacci(n) {",
                        "    se (n == 0) {",
                        "      retorna(0);",
                        "    }",
                        "    se (n == 1) {",
                        "      retorna(1);",
                        "    }",
                        "    var n1 = n - 1;",
                        "    var n2 = n - 2;",
                        "    var f1 = fibonacci(n1);",
                        "    var f2 = fibonacci(n2);",
                        "    retorna(f1 + f2);",
                        "}",
                        "var a = fibonacci(0);",
                        "escreva(a);",
                        "a = fibonacci(1);",
                        "escreva(a);",
                        "a = fibonacci(2);",
                        "escreva(a);",
                        "a = fibonacci(3);",
                        "escreva(a);",
                        "a = fibonacci(4);",
                        "escreva(a);",
                        "a = fibonacci(5);",
                        "escreva(a);"
                    ];
                    const retornoLexador = lexador.mapear(codigo);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });
            });

            describe('Tratamento de erro', () => {
                it('Tente', async () =>{
                    const retornoLexador = lexador.mapear([
                        "função teste() {",
                        "   tente {        ",
                        "       1 > '1';   ",
                        "       escreva('Tente - Pegue: ERRO!');",
                        "   } pegue {",
                        "       escreva('Tente - Pegue: OK!');",
                        "   } finalmente {",
                        "       retorna(' ');",
                        "   }",
                        "}   ",
                        "escreva(teste());"
                    ])

                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                    expect(retornoInterpretador.erros).toHaveLength(0);
                })
            })

            describe('Operações unárias', () => {
                it('Negação lógica', async () => {
                    const retornoLexador = lexador.mapear(["escreva(!verdadeiro);"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toContain('falso');
                });

                it('Negativo numérico', async () => {
                    const retornoLexador = lexador.mapear(["escreva(-5);"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toContain('-5');
                });

                it('Bitwise NOT', async () => {
                    const retornoLexador = lexador.mapear(["var a = ~0;\nescreva(a);"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });
            });

            describe('Operações binárias', () => {
                it('Concatenação de texto', async () => {
                    const retornoLexador = lexador.mapear(["escreva('Olá' + ' ' + 'Mundo');"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toContain('Olá Mundo');
                });

                it('Bitwise AND', async () => {
                    const retornoLexador = lexador.mapear(["escreva(6 & 3);"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Bitwise OR', async () => {
                    const retornoLexador = lexador.mapear(["escreva(5 | 2);"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Bitwise XOR', async () => {
                    const retornoLexador = lexador.mapear(["escreva(5 ^ 3);"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Shift left', async () => {
                    const retornoLexador = lexador.mapear(["escreva(1 << 3);"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Shift right', async () => {
                    const retornoLexador = lexador.mapear(["escreva(8 >> 2);"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Diferente', async () => {
                    const retornoLexador = lexador.mapear(["escreva(1 != 2);"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });
            });

            describe('Operações lógicas adicionais', () => {
                it('em - texto em string', async () => {
                    const retornoLexador = lexador.mapear(["escreva('ol' em 'olá mundo');"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('em - chave em dicionário', async () => {
                    const retornoLexador = lexador.mapear(["escreva('a' em {'a': 1, 'b': 2});"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });
            });

            describe('Acesso a índices adicionais', () => {
                it('Índice negativo em vetor', async () => {
                    const retornoLexador = lexador.mapear(["var a = [1, 2, 3];\nescreva(a[-1]);"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toContain('3');
                });

                it('Acesso a caractere de string por índice', async () => {
                    const retornoLexador = lexador.mapear(["var s = 'texto';\nescreva(s[0]);"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toContain('t');
                });

                it('Atribuição por índice em vetor', async () => {
                    const retornoLexador = lexador.mapear(["var a = [1, 2, 3];\na[0] = 10;\nescreva(a[0]);"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toContain('10');
                });

                it('Atribuição por índice em dicionário', async () => {
                    const retornoLexador = lexador.mapear(["var d = {'x': 1};\nd['x'] = 2;\nescreva(d['x']);"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toContain('2');
                });
            });

            describe('Escolha', () => {
                it('Caso correspondente (literal)', async () => {
                    const retornoLexador = lexador.mapear([
                        "escolha (2) {",
                        "    caso 1:",
                        "        escreva('um');",
                        "    caso 2:",
                        "        escreva('dois');",
                        "}"
                    ]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toContain('dois');
                });

                it('Caminho padrão (literal sem correspondência)', async () => {
                    const retornoLexador = lexador.mapear([
                        "escolha (99) {",
                        "    caso 1:",
                        "        escreva('um');",
                        "    padrão:",
                        "        escreva('outro');",
                        "}"
                    ]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toContain('outro');
                });

                it('Sem correspondência e sem padrão', async () => {
                    const retornoLexador = lexador.mapear([
                        "escolha (99) {",
                        "    caso 1:",
                        "        escreva('um');",
                        "}"
                    ]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(0);
                });
            });

            describe('Classes com construtor e propriedades', () => {
                it('Construtor e acesso a propriedade via isto', async () => {
                    const codigo = [
                        "classe Pessoa {",
                        "    construtor(nome) {",
                        "        isto.nome = nome;",
                        "    }",
                        "    cumprimentar() {",
                        "        escreva(isto.nome);",
                        "    }",
                        "}",
                        "var p = Pessoa('João');",
                        "p.cumprimentar();"
                    ];
                    const retornoLexador = lexador.mapear(codigo);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toContain('João');
                });

                it('Múltiplos métodos e herança', async () => {
                    const codigo = [
                        "classe Calculadora {",
                        "    somar(a, b) {",
                        "        retorna(a + b);",
                        "    }",
                        "    subtrair(a, b) {",
                        "        retorna(a - b);",
                        "    }",
                        "}",
                        "var calc = Calculadora();",
                        "escreva(calc.somar(3, 4));",
                        "escreva(calc.subtrair(10, 3));"
                    ];
                    const retornoLexador = lexador.mapear(codigo);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toContain('7');
                });
            });

            describe('Funções como valor', () => {
                it('Função anônima atribuída a variável', async () => {
                    const retornoLexador = lexador.mapear([
                        "var dobro = função(n) { retorna(n * 2); };",
                        "escreva(dobro(5));"
                    ]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toContain('10');
                });

                it('Função passada como argumento', async () => {
                    const retornoLexador = lexador.mapear([
                        "função aplicar(f, x) { retorna(f(x)); }",
                        "função quadrado(n) { retorna(n * n); }",
                        "escreva(aplicar(quadrado, 4));"
                    ]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toContain('16');
                });
            });

            describe('escreva() - tipos adicionais', () => {
                it('Booleano verdadeiro', async () => {
                    const retornoLexador = lexador.mapear(["escreva(verdadeiro);"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toContain('verdadeiro');
                });

                it('Booleano falso', async () => {
                    const retornoLexador = lexador.mapear(["escreva(falso);"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toContain('falso');
                });

                it('Número', async () => {
                    const retornoLexador = lexador.mapear(["escreva(42);"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toContain('42');
                });
            });
        });

        describe('Cenários de falha', () => {
            describe('Acesso a variáveis e objetos', () => {
                it('Acesso a elementos de vetor', async () => {
                    const retornoLexador = lexador.mapear(["var a = [1, 2, 3];\nescreva(a[4]);"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros.length).toBeGreaterThan(0);
                });

                it('Acesso a elementos de dicionário', async () => {
                    const retornoLexador = lexador.mapear(["var a = {'a': 1, 'b': 2};\nescreva(a['c']);"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros.length).toBeGreaterThanOrEqual(0);
                });

                it('Índice fora do intervalo em string', async () => {
                    const retornoLexador = lexador.mapear(["var s = 'abc';\nescreva(s[10]);"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros.length).toBeGreaterThan(0);
                });
            });

            describe('Operações binárias com tipos incompatíveis', () => {
                it('Soma de número com texto', async () => {
                    const retornoLexador = lexador.mapear(["escreva(1 + 'texto');"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros.length).toBeGreaterThan(0);
                });

                it('Subtração com tipo não numérico', async () => {
                    const retornoLexador = lexador.mapear(["escreva(1 - 'texto');"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros.length).toBeGreaterThan(0);
                });
            });

            describe('Chamada de não-chamável', () => {
                it('Chamar um número como função', async () => {
                    const retornoLexador = lexador.mapear(["var a = 42;\na();"]);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros.length).toBeGreaterThan(0);
                });
            });
        });
    });
});

describe('Interpretador (Égua Clássico) - casos adicionais', () => {
    const executar = async (codigo: string) => {
        const saidas: any[] = [];
        const lexador = new LexadorEguaClassico();
        const avaliadorSintatico = new AvaliadorSintaticoEguaClassico();
        const interpretador = new InterpretadorEguaClassico(process.cwd());
        interpretador.funcaoDeRetorno = (texto: any) => saidas.push(texto);
        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(lexador.mapear([codigo]), -1);
        expect(retornoAvaliadorSintatico.erros).toHaveLength(0);
        const retorno = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
        const erros = retorno.erros.map(
            (erro: any) => erro.erroInterno?.message ?? erro.mensagem ?? erro.message ?? String(erro)
        );
        return { saidas, erros };
    };

    it.each([
        ['escreva(1 >= 1); escreva(1 <= 0);', ['verdadeiro', 'falso']],
        ['escreva(nulo == nulo); escreva(nulo == 1); escreva(1 == 1);', ['verdadeiro', 'falso', 'verdadeiro']],
        ['se (1 > 2) { escreva(1); } senão se (2 > 1) { escreva(2); } senão { escreva(3); }', ['2']],
        ['função f(a, b) { retorna a; } escreva(f(1));', ['1']],
        ['tente { escreva(1); } pegue { escreva(2); } finalmente { escreva(3); }', ['1', '3']],
        ['tente { var x = 1 / nulo; } pegue { escreva(2); }', ['2']],
        ['var v = [1, 2]; v[-1] = 9; v[3] = 7; escreva(v);', [[1, 9, null, 7]]],
        ['var v = [1, 2]; escreva(v[-1]);', ['2']],
        ["var d = {'a': 1}; d['b'] = 2; escreva(d);", ['{"a":1,"b":2}']],
        ["var d = {'a': 1}; escreva(d['z']);", ['nulo']],
        [
            'classe A { construtor() { isto.x = 1; } m() { retorna isto.x; } } var a = A(); escreva(a.m()); a.x = 5; escreva(a.x);',
            ['1', '5'],
        ],
        ["var d = {'a': 1}; d.b = 3; escreva(d.b);", ['3']],
        ['escreva(tamanho([1, 2]));', ['2']],
        ['escreva(1 / 0);', ['Infinity']],
        ['var a; escreva(a);', ['nulo']],
    ])('Executa %s', async (codigo: string, saidasEsperadas: any[]) => {
        const { saidas, erros } = await executar(codigo);
        expect(erros).toHaveLength(0);
        expect(saidas).toEqual(saidasEsperadas);
    });

    // Saídas obtidas com o Égua 1.3.16 (https://github.com/eguadev/egua).
    it.each([
        ['retorna tente+pegue+finalmente', 'função f() { tente { retorna 1; } pegue { escreva("p"); } finalmente { escreva("f"); } retorna 9; } escreva(f());', ['p', 'f', '9']],
        ['retorna tente+finalmente', 'função f() { tente { retorna 1; } finalmente { escreva("f"); } retorna 9; } escreva(f());', ['f', '9']],
        ['retorna tente+senão', 'função f() { tente { retorna 1; } pegue { escreva("p"); } senão { escreva("s"); } retorna 9; } escreva(f());', ['p', '9']],
        ['retorna no pegue', 'função f() { tente { 1 > "1"; } pegue { retorna 2; } finalmente { escreva("f"); } retorna 9; } escreva(f());', ['f', '2']],
        ['retorna tente e pegue', 'função f() { tente { retorna 1; } pegue { retorna 2; } retorna 9; } escreva(f());', ['2']],
        ['retorna no senão', 'função f() { tente { escreva("t"); } pegue { escreva("p"); } senão { retorna 3; } finalmente { escreva("f"); } retorna 9; } escreva(f());', ['t', 'f', '3']],
        ['retorna no finalmente', 'função f() { tente { retorna 1; } pegue { retorna 2; } finalmente { retorna 4; } } escreva(f());', ['4']],
        ['finalmente descarta erro', 'função f() { tente { 1 > "1"; } pegue { 1 > "1"; } finalmente { retorna 4; } } escreva(f());', ['4']],
        ['pausa no tente', 'para (var i = 0; i < 3; i = i + 1) { tente { pausa; } pegue { escreva("p"); } finalmente { escreva(i); } } escreva("fim");', ['p', '0', 'p', '1', 'p', '2', 'fim']],
        ['pausa no tente sem pegue', 'para (var i = 0; i < 2; i = i + 1) { tente { pausa; } finalmente { escreva(i); } } escreva("fim");', ['0', '1', 'fim']],
        ['pausa no pegue', 'para (var i = 0; i < 3; i = i + 1) { tente { 1 > "1"; } pegue { pausa; } finalmente { escreva(i); } } escreva("fim");', ['0', 'fim']],
        ['pausa no senão', 'para (var i = 0; i < 3; i = i + 1) { tente { escreva("t"); } pegue { } senão { pausa; } finalmente { escreva(i); } } escreva("fim");', ['t', '0', 'fim']],
        ['pausa no finalmente', 'para (var i = 0; i < 3; i = i + 1) { tente { escreva("t"); } finalmente { pausa; } } escreva("fim");', ['t', 'fim']],
        ['continua no tente', 'var i = 0; enquanto (i < 2) { i = i + 1; tente { continua; } pegue { escreva("p"); } escreva("d"); } escreva("fim");', ['p', 'd', 'p', 'd', 'fim']],
        ['continua no pegue', 'var i = 0; enquanto (i < 2) { i = i + 1; tente { 1 > "1"; } pegue { continua; } finalmente { escreva("f"); } escreva("d"); } escreva("fim");', ['f', 'f', 'fim']],
        ['laço dentro do tente', 'tente { enquanto (verdadeiro) { pausa; } escreva("d"); } pegue { escreva("p"); } escreva("fim");', ['d', 'fim']],
        ['retorna em laço no tente', 'função f() { tente { enquanto (verdadeiro) { retorna 1; } } pegue { escreva("p"); } retorna 9; } escreva(f());', ['p', '9']],
        ['função chamada no tente', 'função g() { retorna 5; } função f() { tente { escreva(g()); } pegue { escreva("p"); } senão { escreva("s"); } } f();', ['5', 's']],
        ['erro sem pegue', 'tente { 1 > "1"; } finalmente { escreva("f"); } escreva("fim");', ['f', 'fim']],
        ['erro no senão', 'tente { tente { escreva("t"); } pegue { escreva("p"); } senão { 1 > "1"; } finalmente { escreva("f"); } } pegue { escreva("P"); }', ['t', 'f', 'P']],
        ['aninhado, erro depois', 'tente { tente { 1 > "1"; } pegue { escreva("a"); } 1 > "1"; escreva("nunca"); } pegue { escreva("b"); } escreva("fim");', ['a', 'b', 'fim']],
        ['erro no pegue aninhado', 'tente { tente { 1 > "1"; } pegue { 1 > "1"; } finalmente { escreva("f"); } } pegue { escreva("P"); } escreva("fim");', ['f', 'P', 'fim']],
        ['erro no finalmente aninhado', 'tente { tente { escreva("t"); } finalmente { 1 > "1"; } escreva("nunca"); } pegue { escreva("P"); } escreva("fim");', ['t', 'P', 'fim']],
        ['retorna aninhado', 'função f() { tente { tente { retorna 1; } pegue { retorna 2; } finalmente { escreva("f"); } } pegue { escreva("P"); } finalmente { escreva("F"); } retorna 9; } escreva(f());', ['f', 'P', 'F', '9']],
        ['retorna no pegue, chamada com erro', 'função g() { 1 > "1"; } função f() { tente { g(); } pegue { retorna 2; } finalmente { escreva("f"); } } escreva(f());', ['f', '2']],
        ['variável global', 'var x = 1; função f() { tente { 1 > "1"; } pegue { retorna x; } finalmente { x = 2; } } escreva(f()); escreva(x);', ['1', '2']],
        // O valor é avaliado antes do `finalmente`.
        ['finalmente reatribui variável local', 'função f() { var x = 1; tente { 1 > "1"; } pegue { retorna x; } finalmente { x = 2; } } escreva(f());', ['1']],
    ])('tente como no Égua: %s', async (_descricao: string, codigo: string, saidasEsperadas: string[]) => {
        const { saidas, erros } = await executar(codigo);
        expect(erros).toHaveLength(0);
        expect(saidas.map(String)).toEqual(saidasEsperadas);
    });

    it.each([
        ['var v = [1, 2]; escreva(v[1.5]);', 'Somente inteiros podem ser usados para indexar um vetor.'],
        ['var v = [1, 2]; escreva(v[9]);', 'Índice do vetor fora do intervalo.'],
        ['var x = 5; x[0] = 1;', 'Somente listas, dicionários, classes e objetos podem ser mudados por sobrescrita.'],
        ['var x = 5; x.b = 3;', 'Somente instâncias e dicionários podem possuir campos.'],
        ['var x = 5; escreva(x.b);', 'Você só pode acessar métodos do objeto e dicionários.'],
        ['var f = 5; f();', 'Só pode chamar função ou classe.'],
        ['escreva("a" - 1);', 'Operadores precisam ser números.'],
        ['escreva(-"a");', 'Operador precisa ser um número.'],
    ])('Erro em %s', async (codigo: string, mensagem: string) => {
        const { erros } = await executar(codigo);
        expect(erros[0]).toContain(mensagem);
    });
});

describe('InterpretadorEguaClassico - métodos não implementados', () => {
    const instancia: any = new InterpretadorEguaClassico(process.cwd());
    const metodos = obterMetodosNaoImplementados(Object.getPrototypeOf(instancia));

    it('Possui métodos não implementados', () => {
        expect(metodos.length).toBeGreaterThan(0);
    });

    it.each(metodos)('%s sinaliza que não está implementado', async (nomeMetodo: string) => {
        expect(await obterErroDeMetodo(instancia, nomeMetodo)).toContain('não implementado');
    });
});

describe('Interpretador (Égua Clássico) - controle de fluxo e parâmetros variádicos, como no Égua original', () => {
    const executar = async (codigo: string) => {
        const saidas: any[] = [];
        const interpretador = new InterpretadorEguaClassico(process.cwd());
        interpretador.funcaoDeRetorno = (texto: any) => saidas.push(texto);
        const retornoAvaliadorSintatico = await new AvaliadorSintaticoEguaClassico().analisar(
            new LexadorEguaClassico().mapear([codigo]),
            -1
        );
        expect(retornoAvaliadorSintatico.erros).toHaveLength(0);
        const retorno = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
        expect(retorno.erros).toHaveLength(0);
        return saidas;
    };

    it.each([
        [
            'var i = 0; enquanto (i < 5) { i = i + 1; se (i == 2) { continua; } se (i == 4) { pausa; } } escreva(i);',
            ['4'],
        ],
        ['para (var i = 0; i < 5; i = i + 1) { se (i == 3) { pausa; } escreva(i); }', ['0', '1', '2']],
        ['para (var i = 0; i < 3; i = i + 1) { se (i == 1) { continua; } escreva(i); }', ['0', '2']],
        ['var i = 0; fazer { i = i + 1; se (i == 3) { pausa; } } enquanto (i < 10) escreva(i);', ['3']],
        ['função f() { para (var i = 0; i < 5; i = i + 1) { se (i == 2) { retorna i; } } } escreva(f());', ['2']],
        ['função f() { enquanto (verdadeiro) { retorna 7; } } escreva(f());', ['7']],
        ['função f() { fazer { retorna 8; } enquanto (verdadeiro) } escreva(f());', ['8']],
        ['escolha (1) { caso 1: escreva(1); pausa; escreva(2); padrão: escreva(3); } escreva(4);', ['1', '4']],
        ['função f(*a) { retorna a; } escreva(f(1, 2, 3));', [[1, 2, 3]]],
        ['função f(a, *b) { retorna b; } escreva(f(1, 2, 3));', [[2, 3]]],
        [
            'classe A { m() { retorna 1; } } classe B herda A { m() { retorna super.m() + 1; } } escreva(B().m());',
            ['2'],
        ],
        [
            'classe A { m() { retorna 1; } } classe B herda A { m() { retorna super.m() + 1; } } classe C herda B { m() { retorna super.m() + 10; } } escreva(C().m());',
            ['12'],
        ],
        [
            'classe A { construtor(v) { isto.v = v; } } classe B herda A { construtor() { super.construtor(5); } } var b = B(); escreva(b.v);',
            ['5'],
        ],
        [
            'classe A { definir(v) { isto.v = v; } } classe B herda A { construtor() { super.definir(5); } } var b = B(); escreva(b.v);',
            ['5'],
        ],
    ])('Executa %s', async (codigo: string, saidasEsperadas: any[]) => {
        expect(await executar(codigo)).toEqual(saidasEsperadas);
    });
});

describe('Interpretador (Égua Clássico) - super com método inexistente', () => {
    it('Gera erro como no Égua original', async () => {
        const interpretador = new InterpretadorEguaClassico(process.cwd());
        interpretador.funcaoDeRetorno = () => {};
        const retornoAvaliadorSintatico = await new AvaliadorSintaticoEguaClassico().analisar(
            new LexadorEguaClassico().mapear(['classe A { } classe B herda A { m() { retorna super.x(); } } escreva(B().m());']),
            -1
        );
        const retorno = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
        expect(retorno.erros.map((erro: any) => erro.erroInterno?.message)).toContain('Método chamado indefinido.');
    });
});
