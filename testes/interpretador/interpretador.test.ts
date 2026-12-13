import { AvaliadorSintatico } from '../../fontes/avaliador-sintatico';
import { ResultadoParcialInterpretadorInterface } from '../../fontes/interfaces';
import { Interpretador } from '../../fontes/interpretador';
import { Lexador } from '../../fontes/lexador';

describe('Interpretador', () => {
    describe('interpretar()', () => {
        let lexador: Lexador;
        let avaliadorSintatico: AvaliadorSintatico;
        let interpretador: Interpretador;

        let _saidas: string[] = [];
        const funcaoSaida = (texto: string) => {
            _saidas.push(texto);
        }

        beforeEach(() => {
            _saidas = [];
            lexador = new Lexador();
            avaliadorSintatico = new AvaliadorSintatico();
            interpretador = new Interpretador(process.cwd(), false, funcaoSaida, funcaoSaida);
        });

        describe('Formatação de strings com operador %', () => {
                it('Formatação com %s (string)', async () => {
                    const codigo = ['escreva("Olá %s" % "Mark")'];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(
                        retornoLexador,
                        -1
                    );

                    const retornoInterpretador = await interpretador.interpretar(
                        retornoAvaliadorSintatico.declaracoes
                    );
                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('Olá Mark');
                });

                it('Formatação com %d (inteiro)', async () => {
                    const codigo = ['escreva("Idade: %d anos" % 25)'];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(
                        retornoLexador,
                        -1
                    );

                    const retornoInterpretador = await interpretador.interpretar(
                        retornoAvaliadorSintatico.declaracoes
                    );

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('Idade: 25 anos');
                });

                it('Formatação com %d converte float para inteiro', async () => {
                    const codigo = ['escreva("Valor: %d" % 3.7)'];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(
                        retornoLexador,
                        -1
                    );

                    const retornoInterpretador = await interpretador.interpretar(
                        retornoAvaliadorSintatico.declaracoes
                    );

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('Valor: 3');
                });

                it('Formatação com %f (flutuante)', async () => {
                    const codigo = ['escreva("Pi: %f" % 3.14159)'];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(
                        retornoLexador,
                        -1
                    );

                    const retornoInterpretador = await interpretador.interpretar(
                        retornoAvaliadorSintatico.declaracoes
                    );

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('Pi: 3.14159');
                });

                it('Formatação com %.2f (flutuante com 2 casas decimais)', async () => {
                    const codigo = ['escreva("Preço: R$ %.2f" % 19.99)'];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(
                        retornoLexador,
                        -1
                    );

                    const retornoInterpretador = await interpretador.interpretar(
                        retornoAvaliadorSintatico.declaracoes
                    );

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('Preço: R$ 19.99');
                });

                it('Formatação com %.4f (flutuante com 4 casas decimais)', async () => {
                    const codigo = ['escreva("Pi: %.4f" % 3.14159265)'];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(
                        retornoLexador,
                        -1
                    );

                    const retornoInterpretador = await interpretador.interpretar(
                        retornoAvaliadorSintatico.declaracoes
                    );

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('Pi: 3.1416');
                });

                it('Formatação com %x (hexadecimal caixa baixa)', async () => {
                    const codigo = ['escreva("Hex: %x" % 255)'];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(
                        retornoLexador,
                        -1
                    );

                    const retornoInterpretador = await interpretador.interpretar(
                        retornoAvaliadorSintatico.declaracoes
                    );

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('Hex: ff');
                });

                it('Formatação com %X (hexadecimal caixa alta)', async () => {
                    const codigo = ['escreva("Hex: %X" % 255)'];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(
                        retornoLexador,
                        -1
                    );

                    const retornoInterpretador = await interpretador.interpretar(
                        retornoAvaliadorSintatico.declaracoes
                    );

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('Hex: FF');
                });

                it('Formatação com %o (octal)', async () => {
                    const codigo = ['escreva("Octal: %o" % 8)'];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(
                        retornoLexador,
                        -1
                    );

                    const retornoInterpretador = await interpretador.interpretar(
                        retornoAvaliadorSintatico.declaracoes
                    );

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('Octal: 10');
                });

                it('Formatação com múltiplos valores usando tupla', async () => {
                    const codigo = ['escreva("Nome: %s, Idade: %d" % ("João", 30))'];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(
                        retornoLexador,
                        -1
                    );

                    const retornoInterpretador = await interpretador.interpretar(
                        retornoAvaliadorSintatico.declaracoes
                    );
                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('Nome: João, Idade: 30');
                });

                it('Formatação com múltiplos valores usando vetor', async () => {
                    const codigo = ['escreva("X: %d, Y: %d, Z: %d" % [10, 20, 30])'];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(
                        retornoLexador,
                        -1
                    );

                    const retornoInterpretador = await interpretador.interpretar(
                        retornoAvaliadorSintatico.declaracoes
                    );
                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('X: 10, Y: 20, Z: 30');
                });

                it('Formatação com %% (porcentagem literal)', async () => {
                    const codigo = ['escreva("Taxa: %d%%" % 15)'];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(
                        retornoLexador,
                        -1
                    );

                    const retornoInterpretador = await interpretador.interpretar(
                        retornoAvaliadorSintatico.declaracoes
                    );
                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('Taxa: 15%');
                });

                it('Formatação com variáveis', async () => {
                    const codigo = [
                        'var nome = "Maria"',
                        'var idade = 25',
                        'var mensagem = "Olá, %s! Você tem %d anos." % (nome, idade)',
                        'escreva(mensagem)'
                    ];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(
                        retornoLexador,
                        -1
                    );
                    const retornoInterpretador = await interpretador.interpretar(
                        retornoAvaliadorSintatico.declaracoes
                    );

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('Olá, Maria! Você tem 25 anos.');
                });

                it('Erro: especificador desconhecido', async () => {
                    const codigo = ['escreva("Teste: %z" % 123)'];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(
                        retornoLexador,
                        -1
                    );

                    const retornoInterpretador = await interpretador.interpretar(
                        retornoAvaliadorSintatico.declaracoes
                    );

                    expect(retornoInterpretador.erros).toHaveLength(1);
                    expect(retornoInterpretador.erros[0].erroInterno.message).toContain('Especificador de formato desconhecido: %z');
                });

                it('Erro: valores insuficientes', async () => {
                    const codigo = ['escreva("Nome: %s, Idade: %d" % "João")'];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(
                        retornoLexador,
                        -1
                    );

                    const retornoInterpretador = await interpretador.interpretar(
                        retornoAvaliadorSintatico.declaracoes
                    );

                    expect(retornoInterpretador.erros).toHaveLength(1);
                    expect(retornoInterpretador.erros[0].erroInterno.message).toContain('Argumentos insuficientes para a string de formatação');
                });

                it('Erro: valores em excesso', async () => {
                    const codigo = ['escreva("Nome: %s" % ("João", 30))'];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(
                        retornoLexador,
                        -1
                    );

                    const retornoInterpretador = await interpretador.interpretar(
                        retornoAvaliadorSintatico.declaracoes
                    );

                    expect(retornoInterpretador.erros).toHaveLength(1);
                    expect(retornoInterpretador.erros[0].erroInterno.message).toContain('Nem todos os argumentos foram convertidos durante a formatação da string.');
                });

                it('Operador % matemático ainda funciona com números', async () => {
                    const codigo = ['escreva(10 % 3)'];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(
                        retornoLexador,
                        -1
                    );

                    const retornoInterpretador = await interpretador.interpretar(
                        retornoAvaliadorSintatico.declaracoes
                    );

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('1');
                });
            });

        describe('Cenários de sucesso', () => {
            describe('Acesso a operações matemáticas em posições de vetor', () => {
                it('Espera-se que atribuição com acumulador seja bem sucedida', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'var pilha = [1, 2, 3, 4]',
                            'pilha[0] += 8',
                            'escreva(pilha[0])'
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saida).toEqual('9');
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                })
            })

            describe('Acesso a variáveis e objetos', () => {
                it('Acesso a elementos de vetor', async () => {
                    const retornoLexador = lexador.mapear([
                        'var a = [1, 2, 3]',
                        'escreva(a[1])'
                    ], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saida).toEqual('2');
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Acesso a elementos de dicionário', async () => {
                    const retornoLexador = lexador.mapear(["var a = {'a': 1, 'b': 2}", "escreva(a['b'])"], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saida).toEqual('2');
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Deve retornar valores falsy ao acessar chave de dicionário', async () => {
                    const retornoLexador = lexador.mapear([
                        "var d = {'chave': falso}",
                        "escreva(d['chave'])"
                    ], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas[0]).toBe('falso');
                });
            });

            describe('Acesso por intervalo (fatiamento) de vetor', () => {
                it('vetor[inicio:fim]', async () => {
                    const retornoLexador = lexador.mapear([
                        'var vetor = [1, 2, 3, 4, 5]',
                        'escreva(vetor[1:3])'
                    ], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas[0]).toEqual('[2, 3]');
                });

                it('vetor[:fim] parte do início', async () => {
                    const retornoLexador = lexador.mapear([
                        'var vetor = [1, 2, 3, 4, 5]',
                        'escreva(vetor[:3])'
                    ], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas[0]).toEqual('[1, 2, 3]');
                });

                it('vetor[inicio:] até o final', async () => {
                    const retornoLexador = lexador.mapear([
                        'var vetor = [1, 2, 3, 4, 5]',
                        'escreva(vetor[2:])'
                    ], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas[0]).toEqual('[3, 4, 5]');
                });

                it('vetor[:] cópia completa', async () => {
                    const retornoLexador = lexador.mapear([
                        'var vetor = [1, 2, 3]',
                        'escreva(vetor[:])'
                    ], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas[0]).toEqual('[1, 2, 3]');
                });

                it('vetor[inicio:fim:passo]', async () => {
                    const retornoLexador = lexador.mapear([
                        'var vetor = [0, 1, 2, 3, 4, 5, 6]',
                        'escreva(vetor[0:6:2])'
                    ], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas[0]).toEqual('[0, 2, 4]');
                });

                it('vetor[inicio:fim] com índices negativos', async () => {
                    const retornoLexador = lexador.mapear([
                        'var vetor = [1, 2, 3, 4, 5]',
                        'escreva(vetor[-3:-1])'
                    ], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas[0]).toEqual('[3, 4]');
                });

                it('fatiamento de texto', async () => {
                    const retornoLexador = lexador.mapear([
                        'var texto = "abcdef"',
                        'escreva(texto[1:4])'
                    ], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas[0]).toEqual('bcd');
                });

                it('fatiamento de texto com apenas início negativo', async () => {
                    const retornoLexador = lexador.mapear([
                        'var texto = "arquivo.delegua"',
                        'escreva(texto[-8:])'
                    ], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas[0]).toEqual('.delegua');
                });

                it('vetor[::passo] sem início nem fim explícitos', async () => {
                    const retornoLexador = lexador.mapear([
                        'var vetor = [1, 2, 3, 4, 5]',
                        'escreva(vetor[::2])'
                    ], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas[0]).toEqual('[1, 3, 5]');
                });

                it('vetor[::-1] inverte o vetor', async () => {
                    const retornoLexador = lexador.mapear([
                        'var vetor = [1, 2, 3, 4, 5]',
                        'escreva(vetor[::-1])'
                    ], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas[0]).toEqual('[5, 4, 3, 2, 1]');
                });

                it('vetor[inicio:fim] com fim além do tamanho não lança erro, apenas ajusta ao final', async () => {
                    const retornoLexador = lexador.mapear([
                        'var vetor = [1, 2, 3]',
                        'escreva(vetor[0:10])'
                    ], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas[0]).toEqual('[1, 2, 3]');
                });
            });

            describe('Atribuições', () => {
                it('Atribuição como expressão em escreva retorna representação XML (issue #1138)', async () => {
                    const saidas: string[] = [];
                    const retornoLexador = lexador.mapear(['var x = 10', 'escreva(x = 99)'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: string) => {
                        saidas.push(saida);
                    };

                    const retornoInterpretador = await interpretador.interpretar(
                        retornoAvaliadorSintatico.declaracoes
                    );

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(saidas).toHaveLength(1);
                    expect(saidas[0]).toContain('<atribuir alvo=<variável nome=x tipo=número />');
                    expect(saidas[0]).toContain('valor=<literal valor=99 tipo=número />');
                });

                it('Variável inicializada como nulo e reatribuída como número deve somar corretamente', async () => {
                    const saidas: string[] = [];
                    const retornoLexador = lexador.mapear(
                        ['var setorInicial = nulo', 'setorInicial = 1', 'escreva(setorInicial + 1)'],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: string) => {
                        saidas.push(saida);
                    };

                    const retornoInterpretador = await interpretador.interpretar(
                        retornoAvaliadorSintatico.declaracoes
                    );

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(saidas).toHaveLength(1);
                    expect(saidas[0]).toBe('2');
                });

                it('Atribuição por índice em escreva retorna representação XML', async () => {
                    const saidas: string[] = [];
                    const retornoLexador = lexador.mapear(
                        ['var lista = [1, 2, 3]', 'escreva(lista[0] = 99)', 'escreva(lista[0])'],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: string) => {
                        saidas.push(saida);
                    };

                    const retornoInterpretador = await interpretador.interpretar(
                        retornoAvaliadorSintatico.declaracoes
                    );

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(saidas).toHaveLength(2);
                    expect(saidas[0]).toContain('<atribuição-por-índice objeto=<variável nome=lista');
                    expect(saidas[0]).toContain('valor=<literal valor=99 tipo=número />');
                    expect(saidas[1]).toBe('99');
                });

                it('Trivial var/variavel', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'var a = 1',
                            'variavel b = 2',
                            'variável c = 3',
                            'var a1, a2, a3 = 1, 2, 3',
                            "var bb1, bb2, bb3: vetor = [1, 2, 3], ['1', '2', '3'], ['Olá Mundo!']",

                            'const aa = 1',
                            'constante bb = 2',
                            'fixo cc = 3',
                            'const aa1, aa2, aa3 = 1, 2, 3',
                            "const bb1, bb2, bb3: vetor = [1, 2, 3], ['1', '2', '3'], ['Olá Mundo!']",
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Trivial const/constante/fixo', async () => {
                    const retornoLexador = lexador.mapear(
                        ['const a = 1', 'constante b = "b"', 'fixo c = 3', 'const a1, a2, a3 = 1, 2, 3'],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Vetor', async () => {
                    const retornoLexador = lexador.mapear(['var a = [1, 2, 3]'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Vetor com elemento nulo não descarta o valor (issue #1139)', async () => {
                    const _saidas: string[] = [];
                    const retornoLexador = lexador.mapear(
                        ['var lista = [1, nulo, 3]', 'escreva(lista[1])'],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        _saidas.push(saida);
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('nulo');
                });

                it('Comentário dentro de vetor não vira elemento do vetor', async () => {
                    const _saidas: string[] = [];
                    const retornoLexador = lexador.mapear(
                        [
                            'var lista = [1, // primeiro',
                            'nulo, // segundo',
                            '3]',
                            'escreva(lista.tamanho())',
                            'escreva(lista[1])',
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        _saidas.push(saida);
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(2);
                    expect(_saidas[0]).toBe('3'); // tamanho 3, não 5
                    expect(_saidas[1]).toBe('nulo');
                });

                describe('Dicionários', () => {
                    it('Dicionário, atribuição simples', async () => {
                        const retornoLexador = lexador.mapear([
                            "var a = {'a': 1, 'b': 2}",
                            "escreva(a['b'])"
                        ], -1);
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                    });

                    it('Dicionário, atribuição e soma vetor', async () => {
                        const saidasMensagens = [
                            '3350'
                        ];

                        const retornoLexador = lexador.mapear([
                            'var { estacaoTerraAteColoniaSolis, vilaOmegaAteCidadeNova, luaZetAteBaseDelta } = {',
                            '  "estacaoTerraAteColoniaSolis": 2000,',
                            '  "vilaOmegaAteCidadeNova": 500,',
                            '  "luaZetAteBaseDelta": 850,',
                            '}',
                            'var distanciaTotal = [',
                            '  estacaoTerraAteColoniaSolis,',
                            '  vilaOmegaAteCidadeNova,',
                            '  luaZetAteBaseDelta',
                            '].somar()',
                            'escreva(distanciaTotal)'
                        ], -1);
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                        interpretador.funcaoDeRetorno = (saida: any) => {
                            expect(saidasMensagens.includes(saida)).toBeTruthy();
                        };

                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                    });

                    it('Dicionário com valor zero', async () => {
                        const saidasMensagens = [
                            '0'
                        ];

                        const retornoLexador = lexador.mapear([
                            'var macacos = {',
                            '"Joe": 0,',
                            '"Milo": 0,',
                            '"Kiko": 0',
                            '}',
                            'escreva(macacos[\'Joe\'])',
                        ], -1);
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                        interpretador.funcaoDeRetorno = (saida: any) => {
                            expect(saidasMensagens.includes(saida)).toBeTruthy();
                        };

                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                    });

                    it('Dicionário com definição de variável externa', async () => {
                        const retornoLexador = lexador.mapear([
                            'var frase = "opa"',
                            'var dicionario = {',
                            '"resposta": frase,',
                            '2: frase',
                            '}',
                            'escreva(dicionario)'
                        ], -1);
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                        interpretador.funcaoDeRetorno = (saida: any) => {
                            expect(saida).toBe('{"2": "opa", "resposta": "opa"}');
                        };

                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                    });

                    it('Dicionário com chave lógica', async () => {
                        const retornoLexador = lexador.mapear([
                            'escreva({',
                            'verdadeiro: \'valor\',',
                            'falso: \'valor2\'',
                            '})',
                        ], -1);
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toHaveLength(1);
                        expect(_saidas[0]).toBe("{\"verdadeiro\": \"valor\", \"falso\": \"valor2\"}");
                    });

                    it('Dicionários e referências do montão', async () => {
                        const retornoLexador = lexador.mapear([
                            'var meuDicionario = {',
                            '    "um": "dois",',
                            '    "tres": {',
                            '        "quatro": 5',
                            '    }',
                            '}',
                            'var meuSegundoDicionario = meuDicionario["tres"]',
                            'meuSegundoDicionario["quatro"] = 7',
                            'escreva(meuDicionario["tres"])',
                        ], -1);
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toHaveLength(1);
                        expect(_saidas[0]).toBe("{\"quatro\": 7}");
                    });

                    it('Dicionários cuja referência ao montão migra para o escopo superior', async () => {
                        const retornoLexador = lexador.mapear([
                            'var listaIndices = ["um", "dois", "tres"]',
                            'var dicionarioEscopoSuperior = {}',
                            'para cada indice em listaIndices {',
                            '    dicionarioEscopoSuperior[indice] = {1: 2, 3: 4}',
                            '}',
                            'escreva(dicionarioEscopoSuperior)',
                        ], -1);
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toHaveLength(1);
                        expect(_saidas[0]).toBe("{\"um\": {\"1\": 2, \"3\": 4}, \"dois\": {\"1\": 2, \"3\": 4}, \"tres\": {\"1\": 2, \"3\": 4}}");
                    });

                    it('Vetores de dicionários', async () => {
                        const retornoLexador = lexador.mapear([
                            'var meuVetor = [{',
                            '    "um": "dois",',
                            '    "tres": {',
                            '        "quatro": 5',
                            '    }',
                            '}, {"seis": 7}]',
                            'var meuSegundoVetor = meuVetor',
                            'meuSegundoVetor[1]["oito"] = 9',
                            'escreva(meuVetor)',
                        ], -1);
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toHaveLength(1);
                        expect(_saidas[0]).toBe('[{"um": "dois", "tres": {"quatro": 5}}, {"seis": 7, "oito": 9}]');
                    });

                    it('Dicionários com vetores', async () => {
                        const retornoLexador = lexador.mapear([
                            'var meuDicionario = { "minhaLista": [] }',
                            'meuDicionario.minhaLista.adicionar({"outro": "dicionário"})',
                            'escreva(meuDicionario.minhaLista)'
                        ], -1);

                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toHaveLength(1);
                    });

                    it('Dicionário com atribuição composta (+=) usando chave de variável não deve criar chave "[object Object]"', async () => {
                        const retornoLexador = lexador.mapear([
                            'var contagem = {}',
                            'var dados = "aab"',
                            'para (var i = 0; i < tamanho(dados); i++) {',
                            '    var c = dados[i]',
                            '    se (contagem.contem(c)) {',
                            '        contagem[c] += 1',
                            '    } senao {',
                            '        contagem[c] = 1',
                            '    }',
                            '}',
                            'escreva(contagem)',
                        ], -1);

                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toHaveLength(1);
                        expect(_saidas[0]).toBe('{"a": 2, "b": 1}');
                    });
                });

                it('Concatenação com um operador sendo tipo texto e outro operador qualquer', async () => {
                    const retornoLexador = lexador.mapear(["var a = 1 + '1'"], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Concatenação com atribuição de texto', async () => {
                    const saidasMensagens = [
                        'oi tudo bem'
                    ];

                    const retornoLexador = lexador.mapear([
                        "var frase = ''",
                        "frase += 'oi' + ' tudo bem'",
                        "escreva(frase)"
                    ], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saidasMensagens.includes(saida)).toBeTruthy();
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Concatenação de vetores com operador +', async () => {
                    const retornoLexador = lexador.mapear([
                        'var lista1 = [1, 2, 3]',
                        'var lista2 = [4, 5, 6]',
                        'var lista_concatenada = lista1 + lista2',
                        'escreva(lista_concatenada)'
                    ], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saida).toBe('[1, 2, 3, 4, 5, 6]');
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Concatenação de vetores com operador +=', async () => {
                    const retornoLexador = lexador.mapear([
                        'var lista1 = [1, 2, 3]',
                        'var lista2 = [4, 5, 6]',
                        'lista1 += lista2',
                        'escreva(lista1)'
                    ], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saida).toBe('[1, 2, 3, 4, 5, 6]');
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Concatenação de vetores vazios', async () => {
                    const retornoLexador = lexador.mapear([
                        'var lista1 = []',
                        'var lista2 = []',
                        'var lista_concatenada = lista1 + lista2',
                        'escreva(lista_concatenada)'
                    ], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saida).toBe('[]');
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Interpolação de texto usando \'isto\'', async () => {
                    const saidasMensagens = [
                        'Olá, meu nome é Fernando, como posso lhe ajudar?',
                    ];

                    const retornoLexador = lexador.mapear([
                        'classe Vendedor {',
                        '  nome: texto',
                        '  construtor(nome) {',
                        '    isto.nome = nome',
                        '  }',
                        '  recebaCliente() {',
                        '    escreva(\'Olá, meu nome é ${isto.nome}, como posso lhe ajudar?\')',
                        '  }',
                        '}',
                        'var vendedor = Vendedor(\'Fernando\')',
                        'vendedor.recebaCliente()'
                    ], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saidasMensagens.includes(saida)).toBeTruthy();
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Interpolação de Texto/Função/Expressão', async () => {
                    const saidasMensagens = [
                        'Minha comida favorita é strogonoff',
                        'somar: 8 = 8',
                        'somar com ponto flutuante: 9 = 9',
                        '2',
                        'Valor: falso e verdadeiro',
                        '0',
                    ];
                    const retornoLexador = lexador.mapear(
                        [
                            "var comidaFavorita = 'strogonoff'",
                            'escreva("Minha comida favorita é ${comidaFavorita}")',
                            'funcao somar(num1, num2) {',
                            'retorna num1 + num2;',
                            '}',
                            "escreva('somar: ${somar(5, 3)} = ${4 + 5 - 1}');",
                            "escreva('somar com ponto flutuante: ${somar(5.7, 3.3)} = ${5 + 5 - 1}');",
                            "escreva('${4 - 2 / 1}');",
                            'var logico1 = falso',
                            'var logico2 = verdadeiro',
                            'var zero = 0',
                            'escreva("${zero}")',
                            "escreva('Valor: ${logico1} e ${logico2}')",
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saidasMensagens.includes(saida)).toBeTruthy();
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Interpolação com expressão inválida reporta erro em vez de lançar exceção', async () => {
                    const retornoLexador = lexador.mapear(
                        ["escreva('resultado: ${+}')"],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros.length).toBeGreaterThan(0);
                });

                it('Interpolação de variável nula produz "nulo"', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'var x = nulo',
                            'escreva("valor: ${x}")',
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('valor: nulo');
                });

                it('Incremento e decremento em propriedades de dicionário', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'var macacos = {',
                            '  "Joe": 0,',
                            '  "Milo": 0,',
                            '  "Kiko": 0,',
                            '}',
                            "macacos['Joe'] += 4",
                            "macacos['Milo'] -= 2",
                            "escreva(macacos['Joe']);",
                            "escreva(macacos['Milo']);",
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        _saidas.push(saida);
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(2);
                    expect(_saidas[0]).toBe('4');
                    expect(_saidas[1]).toBe('-2');
                });

                it('Incremento e decremento após variável ou literal', async () => {
                    const saidas: string[] = [];
                    const retornoLexador = lexador.mapear(
                        [
                            'var a = 1',
                            'escreva(a++)',
                            'escreva(a--)',
                            'escreva(++a)',
                            'escreva(--a)',
                            'escreva(++5)',
                            'escreva(--5)',
                        ],
                        -1
                    );

                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        saidas.push(saida);
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(saidas).toHaveLength(6);
                    expect(saidas[0]).toBe('1');
                    expect(saidas[1]).toBe('2');
                    expect(saidas[2]).toBe('2');
                    expect(saidas[3]).toBe('1');
                    expect(saidas[4]).toBe('6');
                    expect(saidas[5]).toBe('4');
                });

                it('Pós-incremento e pós-decremento atualizam a variável corretamente', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'var a = 1',
                            'escreva(a++)',
                            'escreva(a)',
                            'escreva(a--)',
                            'escreva(a)',
                        ],
                        -1
                    );

                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(4);
                    expect(_saidas[0]).toBe('1'); // a++ retorna 1
                    expect(_saidas[1]).toBe('2'); // a foi incrementado
                    expect(_saidas[2]).toBe('2'); // a-- retorna 2
                    expect(_saidas[3]).toBe('1'); // a foi decrementado
                });

                it('Desestruturação de variáveis', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'var a = { "prop1": "b" }',
                            'var { prop1 } = a',
                            'escreva(prop1)'
                        ],
                        -1
                    );

                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('b');
                });

                it('Desestruturação de constantes', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'const a = { "prop1": "c" }',
                            'const { prop1 } = a',
                            'escreva(prop1)'
                        ],
                        -1
                    );

                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('c');
                });

                it('Desestruturação de constantes 2', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'var panda = {',
                            '    "nome": "Panda",',
                            '    "idade": 2500,',
                            '    "planeta": "Planeta dos Pandas"',
                            '}',
                            'const { nome, idade, planeta } = panda',
                            'escreva(nome)',
                            'escreva(idade)',
                            'escreva(planeta)'
                        ],
                        -1
                    );

                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(_saidas).toHaveLength(3);
                    expect(_saidas[0]).toBe('Panda');
                    expect(_saidas[1]).toBe('2500');
                    expect(_saidas[2]).toBe('Planeta dos Pandas');
                });
            });

            describe('Chamada de funções da biblioteca global', () => {
                it('ajuda como argumento de escreva, trivial, sem argumentos', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'escreva(ajuda)'
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('Para usar a ajuda, use como uma função: ajuda(objeto).');
                });

                it('ajuda() como argumento de escreva e como função, sem argumentos', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'escreva(ajuda())'
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toContain('Te damos as boas-vindas ao utilitário de ajuda de Delégua!');
                });

                it('ajuda() como argumento de escreva e como função, com argumentos', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'escreva(ajuda(leia))'
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toContain('permite capturar a entrada do usuário durante a execução do programa.');
                });

                it('Chamada a função nativa aleatorio', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'var numeroAleatorio = aleatorio()',
                            'escreva(numeroAleatorio)'
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toContain('0.');
                });

                it('Chamada a função nativa filtrarPor com função nomeada', async () => {
                    let _saida: string = '';

                    const retornoLexador = lexador.mapear(
                        [
                            'var listaDeIdades = [91, 32, 15, 44, 12, 18, 101]',
                            'funcao checarIdade(idade) {',
                            '    retorna(idade >= 18)',
                            '}',
                            'escreva(filtrarPor(listaDeIdades, checarIdade))'
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        _saida = saida;
                    };

                    await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(_saida).toBeTruthy();
                    expect(_saida).toBe('[91, 32, 44, 18, 101]');
                });

                it('Chamada a função nativa intervalo com inteiros', async () => {
                    let _saida: string = '';

                    const retornoLexador = lexador.mapear(
                        [
                            'escreva(intervalo(1, 5))'
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        _saida = saida;
                    };

                    await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(_saida).toBeTruthy();
                    expect(_saida).toBe('[1, 2, 3, 4]');
                });

                it('Chamada a função nativa intervalo com números decimais', async () => {
                    let _saida: string = '';

                    const retornoLexador = lexador.mapear(
                        [
                            'escreva(intervalo(1.7, 5.9))'
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        _saida = saida;
                    };

                    await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(_saida).toBeTruthy();
                    expect(_saida).toBe('[1, 2, 3, 4]');
                });

                it('Chamada a função nativa intervalo com variáveis', async () => {
                    let _saida: string = '';

                    const retornoLexador = lexador.mapear(
                        [
                            'var inicio = 0',
                            'var fim = 3',
                            'escreva(intervalo(inicio, fim))'
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        _saida = saida;
                    };

                    await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(_saida).toBeTruthy();
                    expect(_saida).toBe('[0, 1, 2]');
                });

                it('Chamada a função nativa intervalo sem início definido', async () => {
                    let _saida: string = '';

                    const retornoLexador = lexador.mapear(
                        [
                            'escreva(intervalo(10))'
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        _saida = saida;
                    };

                    await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(_saida).toBeTruthy();
                    expect(_saida).toBe('[0, 1, 2, 3, 4, 5, 6, 7, 8, 9]');
                });

                it('Chamada a função nativa intervalo com passo definido', async () => {
                    let _saida: string = '';

                    const retornoLexador = lexador.mapear(
                        [
                            'escreva(intervalo(0, 10, 2))'
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        _saida = saida;
                    };

                    await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(_saida).toBeTruthy();
                    expect(_saida).toBe('[0, 2, 4, 6, 8]');
                });

                describe('todos()', () => {
                    it('Chama a função nativa "todos()" com iterável de dados Truly', async () => {
                        let _saida: string = '';

                        const retornoLexador = lexador.mapear(
                            [
                                'var listaDeNumeros = [1, "Delégua", verdadeiro]',
                                'escreva(todos(listaDeNumeros))'
                            ],
                            -1
                        );
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                        interpretador.funcaoDeRetorno = (saida: any) => {
                            _saida = saida;
                        };

                        await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(_saida).toBeTruthy();
                        expect(_saida).toBe('verdadeiro');
                    });

                    it('Chama a função nativa "todos()" com um objeto', async () => {
                        let _saida: string = '';

                        const retornoLexador = lexador.mapear(
                            [
                                'var objetoLegal = { 1: "a", 2: "b", 3: "c" }',
                                'escreva(todos(objetoLegal))'
                            ],
                            -1
                        );
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                        interpretador.funcaoDeRetorno = (saida: any) => {
                            _saida = saida;
                        };

                        await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(_saida).toBeTruthy();
                        expect(_saida).toBe('verdadeiro');
                    });

                    it('Chama a função nativa "todos()" com iterável de dados Falsy', async () => {
                        let _saida: string = '';

                        const retornoLexador = lexador.mapear(
                            [
                                'var listaDeNumeros = [0, "", nulo, falso]',
                                'escreva(todos(listaDeNumeros))'
                            ],
                            -1
                        );
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                        interpretador.funcaoDeRetorno = (saida: any) => {
                            _saida = saida;
                        };

                        await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(_saida).toBeTruthy();
                        expect(_saida).toBe('falso');
                    });
                });

                describe('todosEmCondicao()', () => {
                    it('Chama a função nativa "todosEmCondicao()" para verificar se os elementos do array são par.', async () => {
                        let _saida: string = '';

                        const retornoLexador = lexador.mapear(
                            [
                                'var listaDeNumeros = [1, 2, 3, 4, 5]',
                                'funcao ehPar(valor) {',
                                '    retorna valor % 2 == 0',
                                '}',
                                'escreva(todosEmCondicao(listaDeNumeros, ehPar))'
                            ],
                            -1
                        );
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                        interpretador.funcaoDeRetorno = (saida: any) => {
                            _saida = saida;
                        };

                        await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(_saida).toBe('falso');
                    });

                    it('Chama a função nativa "todosEmCondicao()" para verificar se todos os nomes começam com V', async () => {
                        let _saida: string = '';

                        const retornoLexador = lexador.mapear(
                            [
                                'var listaDeNomes = ["Victor", "Verônica", "Vanessa"]',
                                'funcao verificar_nomes(nome) {',
                                '    retorna nome[0] == "V"',
                                '}',
                                'escreva(todosEmCondicao(listaDeNomes, verificar_nomes))'
                            ],
                            -1
                        );
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                        interpretador.funcaoDeRetorno = (saida: any) => {
                            _saida = saida;
                        };

                        await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(_saida).toBeTruthy();
                        expect(_saida).toBe('verdadeiro');
                    });
                });
            });

            describe('Conversões entre tipos', () => {
                it('Texto para inteiro', async () => {
                    let _saida: string = '';
                    // Aqui vamos simular a resposta para duas variáveis de `leia()`.
                    const respostas = ['5', '8'];
                    interpretador.interfaceEntradaSaida = {
                        question: (mensagem: string, callback: Function) => {
                            callback(respostas.shift());
                        },
                    };

                    const retornoLexador = lexador.mapear(
                        [
                            'var a = inteiro(leia("Digite a: "))',
                            'var b = inteiro(leia("Digite b: "))',
                            'var prod = a * b',
                            'escreva("PROD = ${prod}")'
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        _saida = saida;
                    };

                    await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(_saida).toBeTruthy();
                    expect(_saida).toBe('PROD = 40');
                });

                it('Texto para número', async () => {
                    let _saida: string = '';
                    // Aqui vamos simular a resposta para duas variáveis de `leia()`.
                    const respostas = ['5', '8'];
                    interpretador.interfaceEntradaSaida = {
                        question: (mensagem: string, callback: Function) => {
                            callback(respostas.shift());
                        },
                    };

                    const retornoLexador = lexador.mapear(
                        [
                            'var a = numero(leia("Digite a: "))',
                            'var b = numero(leia("Digite b: "))',
                            'var media = (a * 3.5 + b * 7.5) / 11',
                            'escreva("MEDIA = ${media}")'
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        _saida = saida;
                    };

                    await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(_saida).toBeTruthy();
                    expect(_saida).toBe('MEDIA = 7.045454545454546');
                });

                it('logico() e lógico() (issue #1514)', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'escreva(logico(1))',
                            'escreva(logico(0))',
                            'escreva(lógico(nulo))',
                            'escreva(logico("verdadeiro"))',
                            'escreva(logico("falso"))',
                            'escreva(logico(""))',
                            'escreva(logico("abc"))',
                            'escreva(logico(falso))',
                            'var l: lógico = logico(2)',
                            'escreva(l)',
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    expect(retornoAvaliadorSintatico.erros).toHaveLength(0);

                    const retornoInterpretador = await interpretador.interpretar(
                        retornoAvaliadorSintatico.declaracoes
                    );

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toEqual([
                        'verdadeiro',
                        'falso',
                        'falso',
                        'verdadeiro',
                        'falso',
                        'falso',
                        'verdadeiro',
                        'falso',
                        'verdadeiro',
                    ]);
                });
            });

            describe('Métodos de primitivas (issue #1514)', () => {
                it('encaixar() sem argumentos não altera o vetor', async () => {
                    const retornoLexador = lexador.mapear(
                        ['var g = [1, 2, 3, 4, 5]', 'escreva(g.encaixar(), g)'],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(
                        retornoAvaliadorSintatico.declaracoes
                    );

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toEqual(['[1, 2, 3, 4, 5] [1, 2, 3, 4, 5]']);
                });

                it('encaixar() com posição, quantidade e vários itens', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'var v = [1, 2, 3, 4, 5]',
                            'escreva(v.encaixar(1, 2, "a", "b", "c"))',
                            'escreva(v)',
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(
                        retornoAvaliadorSintatico.declaracoes
                    );

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toEqual(['[2, 3]', '[1, "a", "b", "c", 4, 5]']);
                });

                it('concatenar() aceita vários vetores', async () => {
                    const retornoLexador = lexador.mapear(
                        ['escreva([1, 2].concatenar([], [7]))', 'escreva([1].concatenar([2], [3, 4], [5]))'],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(
                        retornoAvaliadorSintatico.declaracoes
                    );

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toEqual(['[1, 2, 7]', '[1, 2, 3, 4, 5]']);
                });

                it('somar() em vetores de texto, lógico e número', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'escreva(["a", "b"].somar())',
                            'escreva([verdadeiro, verdadeiro].somar())',
                            'escreva([verdadeiro, falso, verdadeiro].somar())',
                            'escreva([1, verdadeiro].somar())',
                            'escreva(["a", verdadeiro].somar())',
                            'escreva([1, 2, 3].somar())',
                            'escreva([].somar())',
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(
                        retornoAvaliadorSintatico.declaracoes
                    );

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toEqual(['ab', '2', '2', '2', 'averdadeiro', '6', '0']);
                });

                it.each([
                    ['var t = "AB"', 'escreva(t.tudoMaiusculo(1))', 'tudoMaiusculo'],
                    ['var t = "AB"', 'escreva(t.aparar(1))', 'aparar'],
                    ['var n = [1]', 'escreva(n.tamanho(1))', 'tamanho'],
                    ['var n = [1]', 'escreva(n.empilhar(1, 2))', 'empilhar'],
                ])(
                    'argumentos a mais geram erro: %s; %s',
                    async (declaracao: string, chamada: string, nomeMetodo: string) => {
                        const retornoLexador = lexador.mapear([declaracao, chamada], -1);
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(
                            retornoLexador,
                            -1
                        );
                        const retornoInterpretador = await interpretador.interpretar(
                            retornoAvaliadorSintatico.declaracoes
                        );

                        expect(retornoInterpretador.erros).toHaveLength(1);
                        expect(retornoInterpretador.erros[0].erroInterno.mensagem).toContain(
                            `O método '${nomeMetodo}' aceita no máximo`
                        );
                        expect(_saidas).toHaveLength(0);
                    }
                );

                it('texto.concatenar() continua aceitando vários textos', async () => {
                    const retornoLexador = lexador.mapear(
                        ['var t = "a"', 'escreva(t.concatenar("b", "c", "d"))'],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(
                        retornoAvaliadorSintatico.declaracoes
                    );

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toEqual(['abcd']);
                });
            });

            describe('Descrever objetos - paraTexto()', () => {
                it('Descrever função com parametros e tipos - DeleguaFuncao', async () => {
                    let _saida: string = '';
                    const retornoLexador = lexador.mapear(
                        ['funcao retorneAlgo(a: inteiro, b: texto) {', '}', 'escreva(retorneAlgo)'],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        _saida = saida;
                    };

                    await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(_saida).toBe('<função nome=retorneAlgo argumentos=<a: inteiro, b: texto> />');
                });

                it('Descrever função com parametros sem tipos - DeleguaFuncao', async () => {
                    let _saida: string = '';
                    const retornoLexador = lexador.mapear(
                        [
                            'funcao retorneAlgo(a, b) {',
                            '}',
                            'escreva(retorneAlgo)'
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        _saida = saida;
                    };

                    await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(_saida).toBe('<função nome=retorneAlgo argumentos=<a: qualquer, b: qualquer> />');
                });

                it('Descrever função com retorno - DeleguaFuncao', async () => {
                    let _saida: string = '';
                    const retornoLexador = lexador.mapear(
                        [
                            'funcao retorneAlgo(): texto {',
                            '   retorna "Algo"', '}',
                            'escreva(retorneAlgo)'
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        _saida = saida;
                    };

                    await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(_saida).toBe('<função nome=retorneAlgo retorna=<texto> />');
                });

                it('Descrever nome função - DeleguaFuncao', async () => {
                    let _saida: string = '';
                    const retornoLexador = lexador.mapear(['funcao retorneAlgo() {', '}', 'escreva(retorneAlgo)'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        _saida = saida;
                    };

                    await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(_saida).toBe('<função nome=retorneAlgo />');
                });

                it('Escrita de vetor com outros objetos dentro', async () => {
                    let saidas: string[] = [];
                    const retornoLexador = lexador.mapear([
                        `funcao retorne() {`,
                        `    retorna ''`,
                        `}`,
                        `const dic = {`,
                        `    "chave": 10`,
                        `}`,
                        `escreva([dic])`,
                        `escreva([retorne])"`,
                    ], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        saidas.push(saida);
                    };

                    await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                    expect(saidas).toBeTruthy();
                });
            });

            describe('Escolha - Caso', () => {
                it('Escolha', async () => {
                    const codigo = [
                        'escolha (1) {',
                        'caso 1:',
                        "escreva('correspondente à opção 1');",
                        'caso 2:',
                        "escreva('correspondente à opção 2');",
                        'padrao:',
                        "escreva('Sem opção correspondente');",
                        '}',
                    ];

                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saida).toBe('correspondente à opção 1');
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Deve parar o loop quando encontrar o primeiro "caso" que satisfaz', async () => {
                    const retornoLexador = lexador.mapear([
                        'var dia = "segunda"',
                        'escolha (dia) {',
                        '   caso "segunda":',
                        '       escreva("Início da semana")',
                        '   caso "segunda":',
                        '       escreva("Isso era pra ser executado de novo?")',
                        '   caso "sexta":',
                        '       escreva("Final de semana")',
                        '}'
                    ], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico
                        .analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador
                        .interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas.length).toBe(1);
                    expect(_saidas[0]).toBe('Início da semana');
                });
            });

            describe('escreva()', () => {
                it('Olá Mundo (escreva() e literal)', async () => {
                    const retornoLexador = lexador.mapear(["escreva('Olá mundo')"], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saida).toEqual('Olá mundo');
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('nulo', async () => {
                    const retornoLexador = lexador.mapear(['escreva(nulo)'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saida).toEqual('nulo');
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('nulo igual a nulo', async () => {
                    const retornoLexador = lexador.mapear(['escreva(nulo == nulo)'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saida).toEqual('verdadeiro');
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('verdadeiro', async () => {
                    const retornoLexador = lexador.mapear(['escreva(verdadeiro)'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saida).toEqual('verdadeiro');
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('falso', async () => {
                    const retornoLexador = lexador.mapear(['escreva(falso)'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saida).toEqual('falso');
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Ordem lexicográfica de textos', async () => {
                    const saidasMensagens = ['verdadeiro', 'falso'];
                    const retornoLexador = lexador.mapear(
                        [
                            "escreva('batata' > 'arroz')",
                            "escreva('batata' < 'arroz')"
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saidasMensagens.includes(saida)).toBeTruthy();
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Escreva múltiplas variáveis', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            "const a = 'batata'",
                            "const b = 'arroz'",
                            'escreva(a, b)'
                        ],
                        -1
                    );

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saida).toEqual('batata arroz');
                    };

                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });
            });

            describe('Operações lógicas', () => {
                it('Operações lógicas - bitwise com variáveis lógicas (&, |, ^)', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'escreva(verdadeiro & falso)',
                            'escreva(verdadeiro | falso)',
                            'escreva(verdadeiro ^ falso)',
                            'escreva(verdadeiro ^ verdadeiro)',
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        _saidas.push(saida);
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(4);
                    expect(_saidas[0]).toBe('falso');
                    expect(_saidas[1]).toBe('verdadeiro');
                    expect(_saidas[2]).toBe('verdadeiro');
                    expect(_saidas[3]).toBe('falso');
                });

                it('Operações lógicas - e/ou como bitwise com números', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'escreva(1 e 3)', // 1 & 3 = 1
                            'escreva(1 ou 2)', // 1 | 2 = 3
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        _saidas.push(saida);
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(2);
                    expect(_saidas[0]).toBe('1');
                    expect(_saidas[1]).toBe('3');
                });

                it('Operações lógicas - concatenação de texto', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'var eVerdadeiro = verdadeiro',
                            'var eFalso = falso',
                            'escreva("Valores: " + eVerdadeiro + " : " + eFalso)',
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Operações lógicas - ou', async () => {
                    const retornoLexador = lexador.mapear(['escreva(verdadeiro ou falso)'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saida).toBe('verdadeiro');
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Operações lógicas - e', async () => {
                    const retornoLexador = lexador.mapear(['escreva(verdadeiro e falso)'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saida).toBe('falso');
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Operações lógicas - nulo e verdadeiro', async () => {
                    const _saidas: string[] = [];
                    const retornoLexador = lexador.mapear(['escreva(nulo == verdadeiro)'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        _saidas.push(saida);
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('falso');
                });

                it('Operações lógicas - negação', async () => {
                    const retornoLexador = lexador.mapear(['!verdadeiro'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                describe('em ou contém', () => {
                    it('Operações lógicas - em', async () => {
                        const retornoLexador = lexador.mapear(['escreva(2 em [1, 2, 3])'], -1);
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                        interpretador.funcaoDeRetorno = (saida: any) => {
                            expect(saida).toBe('verdadeiro');
                        };

                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                    });

                    it('Operações lógicas - \'em\' com dicionário', async () => {
                        const saidasMensagens = [
                            'verdadeiro',
                            'verdadeiro',
                            'falso',
                            'falso'
                        ];

                        const retornoLexador = lexador.mapear([
                            'var dicionario = {',
                            '"1": 1,',
                            '}',
                            'escreva("1" em {"1": 100})',
                            'escreva("1" em dicionario)',
                            'escreva("3" em {"1": 100})',
                            'escreva("10" em dicionario)'
                        ], -1);
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                        interpretador.funcaoDeRetorno = (saida: any) => {
                            expect(saidasMensagens.includes(saida)).toBeTruthy();
                        };

                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                    });

                    it('Contém', async () => {
                        const retornoLexador = lexador.mapear(
                            [
                                'var a = [1, 2, 3, 4, 5]',
                                'escreva(a contém 3)'
                            ],
                            -1);

                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toHaveLength(1);
                        expect(_saidas[0]).toBe('verdadeiro');
                    });

                    it('Não contém', async () => {
                        const retornoLexador = lexador.mapear(
                            [
                                'var a = [2, 4, 6, 8, 10]',
                                'escreva(a não contém 3)'
                            ],
                            -1);

                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toHaveLength(1);
                        expect(_saidas[0]).toBe('verdadeiro');
                    });

                    it('\'em\' com texto - literal encontrado', async () => {
                        const retornoLexador = lexador.mapear(["escreva('a' em 'aab')"], -1);
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toHaveLength(1);
                        expect(_saidas[0]).toBe('verdadeiro');
                    });

                    it('\'em\' com texto - literal não encontrado', async () => {
                        const retornoLexador = lexador.mapear(["escreva('z' em 'aab')"], -1);
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toHaveLength(1);
                        expect(_saidas[0]).toBe('falso');
                    });

                    it('\'em\' com texto - variável no lado esquerdo', async () => {
                        const retornoLexador = lexador.mapear([
                            "var c = 'a'",
                            "escreva(c em 'aab')"
                        ], -1);
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toHaveLength(1);
                        expect(_saidas[0]).toBe('verdadeiro');
                    });

                    it('\'em\' com texto - variável no lado direito', async () => {
                        const retornoLexador = lexador.mapear([
                            "var texto = 'aab'",
                            "escreva('a' em texto)"
                        ], -1);
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toHaveLength(1);
                        expect(_saidas[0]).toBe('verdadeiro');
                    });

                    it('\'contém\' com texto', async () => {
                        const retornoLexador = lexador.mapear(["escreva('aab' contém 'a')"], -1);
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toHaveLength(1);
                        expect(_saidas[0]).toBe('verdadeiro');
                    });

                    it('\'não contém\' com texto', async () => {
                        const retornoLexador = lexador.mapear(["escreva('aab' não contém 'z')"], -1);
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toHaveLength(1);
                        expect(_saidas[0]).toBe('verdadeiro');
                    });
                });

                it('Operações lógicas - bit a bit não', async () => {
                    const retornoLexador = lexador.mapear(['~1'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Operações lógicas - menor menor', async () => {
                    const retornoLexador = lexador.mapear(['1 << 2'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Operações lógicas - maior maior', async () => {
                    const retornoLexador = lexador.mapear(['2 >> 1'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Operações lógicas - bit ou', async () => {
                    const retornoLexador = lexador.mapear(['1 | 2'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Operações lógicas - bit e', async () => {
                    const retornoLexador = lexador.mapear(['1 & 1'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Operações lógicas - bit xor', async () => {
                    const retornoLexador = lexador.mapear(['1 ^ 2'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });
            });

            describe('Operações matemáticas', () => {
                it('Trivial', async () => {
                    const retornoLexador = lexador.mapear(['escreva(5 + 4 * 3 - 2 ** 1 / 6 % 10)'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saida).toEqual('16.666666666666668');
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Subtração unária', async () => {
                    const retornoLexador = lexador.mapear(['-1'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Adição unária com literal inteiro', async () => {
                    const retornoLexador = lexador.mapear(['escreva(+1)'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saida).toBe('1');
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Adição unária com literal número', async () => {
                    const retornoLexador = lexador.mapear(['escreva(+3.14)'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saida).toBe('3.14');
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Adição unária com variável', async () => {
                    const retornoLexador = lexador.mapear(['var a = 42', 'escreva(+a)'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saida).toBe('42');
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Adição unária com número negativo', async () => {
                    const retornoLexador = lexador.mapear(['escreva(+-5)'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saida).toBe('-5');
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Erro: operador ~ aplicado a vetor vazio', async () => {
                    const retornoLexador = lexador.mapear(['escreva([(~[], 0)][0])'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(1);
                    expect(retornoInterpretador.erros[0].erroInterno.mensagem).toBe('Operando precisa ser um número.');
                });

                it('Erro: operador ~ aplicado a vetor com elemento', async () => {
                    const retornoLexador = lexador.mapear(['escreva(~[10])'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(1);
                    expect(retornoInterpretador.erros[0].erroInterno.mensagem).toBe('Operando precisa ser um número.');
                });

                it('Erro: operador ~ aplicado a texto', async () => {
                    const retornoLexador = lexador.mapear(["escreva(~'')"], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(1);
                    expect(retornoInterpretador.erros[0].erroInterno.mensagem).toBe('Operando precisa ser um número.');
                });

                it('Erro: operador ~ aplicado a dicionário', async () => {
                    const retornoLexador = lexador.mapear(['escreva(~{})'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(1);
                    expect(retornoInterpretador.erros[0].erroInterno.mensagem).toBe('Operando precisa ser um número.');
                });

                it('Operador ~ em número válido', async () => {
                    const retornoLexador = lexador.mapear(['escreva(~0)'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saida).toBe('-1');
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Operador ~~ em número real (truncamento)', async () => {
                    const retornoLexador = lexador.mapear(['escreva(~~3.1415)'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saida).toBe('3');
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Subtração de número e texto', async () => {
                    const codigo = ["var a = 1 - '2'"];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador).toBeTruthy();
                    expect(retornoInterpretador.erros).toHaveLength(1);
                    expect(retornoInterpretador.erros[0].erroInterno.mensagem).toBe('Operadores precisam ser números.');
                });

                it('Divisão de inteiro', async () => {
                    const codigo = ['var a = 10 \\ 2', 'escreva(a)'];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saida).toBe('5');
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Exponenciação encadeada', async () => {
                    const codigo = ['escreva(5 ** 2 ** 3)'];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe("390625");
                });

                it('Dicionário + dicionário', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'var a = { "chave1": 1 }',
                            'var b = { "chave2": 2 }',
                            'escreva(a + b)'
                        ],
                    -1);

                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('{\"chave1\": 1, \"chave2\": 2}');
                });

                it('Dicionário.mesclar(dicionário)', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'var d = { "a": 1, "b": 2 }',
                            'escreva(d.mesclar({ "b": 9, "c": 3 }))',
                        ],
                    -1);

                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('{\"a\": 1, \"b\": 9, \"c\": 3}');
                });

                it('Dicionário + dicionário encadeado com mesclar()', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'var d = { "a": 1, "b": 2 }',
                            'escreva((d + { "c": 3 }).mesclar({ "b": 9, "d": 4 }))',
                        ],
                    -1);

                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('{\"a\": 1, \"b\": 9, \"c\": 3, \"d\": 4}');
                });
            });

            describe('Operadores binários diversos', () => {
                it('Operador Elvis', async () => {
                    const retornoLexador = lexador.mapear(['var a = nulo ?: 10', 'escreva(a)'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('10');
                });

                it('Operadores bit a bit encadeados com variáveis inferidas (issue 1427)', async () => {
                    const codigo = [
                        'funcao teste(a, b, c) {',
                        '    var cin = c[0]',
                        '    var x = a ^ b',
                        '    retorne x & cin',
                        '}',
                        'escreva(teste(10, 2, [0]))',
                    ];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('0');
                });
            });

            describe('Tente - Pegue - Finalmente', () => {
                it('Tente', async () => {
                    const saidasMensagens = ['sucesso', 'pronto'];
                    const codigo = [
                        'tente {',
                        "escreva('sucesso');",
                        '} pegue {',
                        "escreva('pegue');",
                        '} finalmente {',
                        "escreva('pronto');",
                        '}',
                    ];

                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saidasMensagens.includes(saida)).toBeTruthy();
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Tente com Pegue parametrizado', async () => {
                    const retornoLexador = lexador.mapear(['tente { i = i + 1 } pegue (erro) { escreva(erro) }'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    expect(retornoAvaliadorSintatico).toBeTruthy();

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Variáveis tipadas mantêm nulo', async () => {
                    const saidas: string[] = [];
                    const codigo = [
                        'var t: texto = nulo',
                        'var n: número? = nulo',
                        'escreva(t == nulo)',
                        'escreva(n == nulo)',
                    ];

                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        saidas.push(saida);
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(saidas).toEqual(['verdadeiro', 'verdadeiro']);
                });

                it('Pegue recebe exceção com mensagem para erros internos de funções chamadas', async () => {
                    const saidas: string[] = [];
                    const codigo = [
                        'funcao acessar(dados) {',
                        '    var vetor = [1]',
                        '    retorna vetor[5].algo',
                        '}',
                        'funcao lancar() {',
                        '    falhar "erro do usuário"',
                        '}',
                        'tente {',
                        '    acessar({})',
                        "    escreva('não deveria chegar aqui')",
                        '} pegue (erro) {',
                        '    escreva(erro.mensagem != nulo)',
                        '}',
                        'tente {',
                        '    lancar()',
                        '} pegue (erro) {',
                        '    escreva(erro.mensagem)',
                        '}',
                    ];

                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        saidas.push(saida);
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(saidas).toEqual(['verdadeiro', 'erro do usuário']);
                });

                it('Tente com senão interno', async () => {
                    const saidasMensagens = ['é diferente', 'pronto'];
                    const codigo = [
                        'tente {',
                        'se (1 != 1) {',
                        "escreva('sucesso');",
                        '}',
                        'senao {',
                        "escreva('é diferente');",
                        '}',
                        '} pegue {',
                        "escreva('pegue');",
                        '} finalmente {',
                        "escreva('pronto');",
                        '}',
                    ];

                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saidasMensagens.includes(saida)).toBeTruthy();
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Pegue', async () => {
                    const codigo = [
                        'tente {',
                        "1 > '1';",
                        "escreva('sucesso');",
                        '} pegue {',
                        "escreva('captura');",
                        '} finalmente {',
                        "escreva('pronto');",
                        '}',
                    ];

                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });
            });

            describe('Condicionais', () => {
                it('condição verdadeira', async () => {
                    const retornoLexador = lexador.mapear(
                        ["se (1 < 2) { escreva('Um menor que dois') } senão { escreva('Nunca será executado') }"],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saida).toEqual('Um menor que dois');
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('condição falsa', async () => {
                    const retornoLexador = lexador.mapear(
                        ["se (1 > 2) { escreva('Nunca acontece') } senão { escreva('Um não é maior que dois') }"],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saida).toEqual('Um não é maior que dois');
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('condição menor igual', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            "se (1 <= 2) { escreva('Um é menor e igual a dois') } senão { escreva('Nunca será executado') }",
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saida).toEqual('Um é menor e igual a dois');
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('condição maior igual', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            "se (2 >= 1) { escreva('Dois é maior ou igual a um') } senão { escreva('Nunca será executado') }",
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saida).toEqual('Dois é maior ou igual a um');
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('condição diferente', async () => {
                    const retornoLexador = lexador.mapear(
                        ["se (2 != 1) { escreva('Dois é diferente de um') } senão { escreva('Nunca será executado') }"],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saida).toEqual('Dois é diferente de um');
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                describe('Se ternário', () => {
                    it('Trivial', async () => {
                        const retornoLexador = lexador.mapear(
                            [
                                'var idade = 20',
                                'var categoria = idade < 18 ? "menor" : "adulto"',
                                'escreva(categoria)'
                            ],
                            -1
                        );
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                        const retorno = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retorno).toBeTruthy();
                        expect(retorno.erros).toHaveLength(0);
                        expect(_saidas).toHaveLength(1);
                        expect(_saidas[0]).toBe('adulto');
                    });
                });
            });

            describe('Laços de repetição', () => {
                describe('Corpo sem chaves', () => {
                    const executar = async (codigo: string[]) => {
                        const retornoLexador = lexador.mapear(codigo, -1);
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                        expect(retornoAvaliadorSintatico.erros).toHaveLength(0);
                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                        expect(retornoInterpretador.erros).toHaveLength(0);
                    };

                    it('para tradicional com uma única declaração', async () => {
                        await executar([
                            'var soma = 0',
                            'para (var i = 1; i <= 4; i++) soma += i',
                            'escreva(soma)',
                        ]);
                        expect(_saidas).toEqual(['10']);
                    });

                    it('para tradicional com atribuição dentro de função', async () => {
                        await executar([
                            'funcao raiz(x: numero): numero {',
                            '    var y: numero = x',
                            '    para (var i = 0; i < 25; i++) y = (y + x / y) / 2',
                            '    retorna y',
                            '}',
                            'escreva(raiz(16))',
                        ]);
                        expect(_saidas).toEqual(['4']);
                    });

                    it('enquanto com uma única declaração', async () => {
                        await executar(['var a = 0', 'enquanto (a < 5) a++', 'escreva(a)']);
                        expect(_saidas).toEqual(['5']);
                    });

                    it('para cada com uma única declaração', async () => {
                        await executar(['para cada x em [1, 2, 3] escreva(x)']);
                        expect(_saidas).toEqual(['1', '2', '3']);
                    });

                    it('sustar em corpo sem chaves', async () => {
                        await executar([
                            'var i = 0',
                            'enquanto (verdadeiro) sustar',
                            'escreva("fim")',
                        ]);
                        expect(_saidas).toEqual(['fim']);
                    });
                });

                it('enquanto', async () => {
                    const retornoLexador = lexador.mapear(['var a = 0;\nenquanto (a < 10) { a = a + 1 }'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Enquanto com retorno pelo escopo', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'var a = 0',
                            'var teste = enquanto a <= 5 {',
                            '    a++',
                            '    retorna a * 6',
                            '}',
                            'escreva(teste)'
                        ], -1);

                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe("[6, 12, 18, 24, 30, 36]");
                });

                it('fazer ... enquanto', async () => {
                    const retornoLexador = lexador.mapear(['var a = 0', 'fazer { a = a + 1 } enquanto (a < 10)'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('fazer ... enquanto com ponto-e-vírgula e sem espaço antes do parêntese', async () => {
                    const retornoLexador = lexador.mapear([
                        'var a = 0',
                        'fazer {',
                        '    a = a + 1',
                        '} enquanto(a < 5);',
                        'se (a == 5)',
                        '    escreva("OK");',
                    ], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    expect(retornoAvaliadorSintatico.erros).toHaveLength(0);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('fazer ... enquanto com retorno pelo escopo', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'var a = 1',
                            'var teste = fazer {',
                            '    ++a',
                            '    retorna a * 6',
                            '} enquanto a <= 5',
                            'escreva(teste)'
                        ], -1);

                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe("[12, 18, 24, 30, 36]");
                });

                it('enquanto verdadeiro com sustar (laço potencialmente infinito)', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'var contador = 0',
                            'enquanto verdadeiro {',
                            '    contador++',
                            '    se contador >= 5000 {',
                            '        sustar',
                            '    }',
                            '}',
                            'escreva(contador)',
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('5000');
                });

                it('fazer ... enquanto verdadeiro com sustar (laço potencialmente infinito)', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'var contador = 0',
                            'fazer {',
                            '    contador++',
                            '    se contador >= 5000 {',
                            '        sustar',
                            '    }',
                            '} enquanto verdadeiro',
                            'escreva(contador)',
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('5000');
                });

                describe('Para cada', () => {
                    it('para cada - trivial', async () => {
                        const saidasMensagens = ['Valor:  1', 'Valor:  2', 'Valor:  3'];
                        const retornoLexador = lexador.mapear(
                            [
                                'para cada elemento em [1, 2, 3] {',
                                "   escreva('Valor: ', elemento)", '}'
                            ],
                            -1
                        );
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                        interpretador.funcaoDeRetorno = (saida: any) => {
                            expect(saidasMensagens.includes(saida)).toBeTruthy();
                        };

                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                    });

                    it('para cada - métodos de primitiva sobre vetor tipado', async () => {
                        const retornoLexador = lexador.mapear(
                            [
                                'funcao partes(a: texto): inteiro { retorna a.dividir("/").tamanho() }',
                                'var lista: texto[] = [" a/b ", "c"]',
                                'para cada item em lista {',
                                '   escreva(item.aparar())',
                                '   escreva(partes(item))',
                                '}'
                            ],
                            -1
                        );
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toEqual(['a/b', '2', 'c', '1']);
                    });

                    it('para cada - vetores de longo e de lógico', async () => {
                        const retornoLexador = lexador.mapear(
                            [
                                'var longos: longo[] = [5, 6000000000]',
                                'longos.adicionar(7)',
                                'para cada item em longos { escreva(item) }',
                                'var logicos: lógico[] = [verdadeiro, falso]',
                                'para cada item em logicos { escreva(item) }',
                                'escreva(longos[1])',
                            ],
                            -1
                        );
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toEqual(['5', '6000000000', '7', 'verdadeiro', 'falso', '6000000000']);
                    });

                    it('para cada - dicionário', async () => {
                        const retornoLexador = lexador.mapear(
                            [
                                'para cada elemento em {"a": 1, "b": 2, "c": 3} {',
                                "   escreva('Valor: ', elemento)",
                                '}'
                            ],
                            -1
                        );
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toHaveLength(3);
                        expect(_saidas[0]).toContain('(\"a\", 1)');
                        expect(_saidas[1]).toContain('(\"b\", 2)');
                        expect(_saidas[2]).toContain('(\"c\", 3)');
                    });

                    it('para cada - texto', async () => {
                        const retornoLexador = lexador.mapear(
                            [
                                'para cada elemento em "UgUNFYGaFYFYGtNUoH" {',
                                "   escreva(elemento)",
                                '}'
                            ],
                            -1
                        );
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toBeTruthy();
                        expect(_saidas).toHaveLength(18);
                    });

                    it('dicionário com desestruturação', async () => {
                        const retornoLexador = lexador.mapear(
                            [
                                'para cada {chave, valor} em {"a": 1, "b": 2, "c": 3} {',
                                "   escreva('${chave}: ${valor}')",
                                '}'
                            ],
                            -1
                        );
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toHaveLength(3);
                        expect(_saidas[0]).toContain('a: 1');
                        expect(_saidas[1]).toContain('b: 2');
                        expect(_saidas[2]).toContain('c: 3');
                    });

                    it('para cada - vetor variável', async () => {
                        const saidasMensagens = ['Valor:  1', 'Valor:  2', 'Valor:  3'];
                        const retornoLexador = lexador.mapear(
                            [
                                'var v = [1, 2, 3]',
                                'para cada elemento em v {',
                                "   escreva('Valor: ', elemento)", '}'
                            ],
                            -1
                        );
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                        interpretador.funcaoDeRetorno = (saida: any) => {
                            expect(saidasMensagens.includes(saida)).toBeTruthy();
                        };

                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                    });

                    it('para cada - aninhado', async () => {
                        let _saidas: string[] = [];
                        const retornoLexador = lexador.mapear(
                            [
                                'var numeros = [1, 2, 3, 4]',
                                'para cada numero de numeros {',
                                '    para cada numero de numeros {',
                                '        escreva(numero)',
                                '    }',
                                '}'
                            ],
                            -1
                        );
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                        interpretador.funcaoDeRetorno = (saida: any) => {
                            _saidas.push(saida);
                        };

                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toHaveLength(16);
                    });

                    it('para cada - vetor gerado por método de primitiva', async () => {
                        const retornoLexador = lexador.mapear(
                            [
                                'var frase = "oi cara de boi"',
                                'var palavras = frase.dividir(" ") // ["oi", "cara", "de", "boi"]',
                                'para cada palavra de palavras {',
                                '    escreva(palavra)',
                                '}'
                            ],
                            -1
                        );
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toHaveLength(4);
                    });

                    it('para cada como construto', async () => {
                        const retornoLexador = lexador.mapear(
                            [
                                'var teste = para cada elemento em [1, 2, 3] {',
                                '    retorna elemento * 4',
                                '}',
                                'escreva(teste)'
                            ], -1);

                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toHaveLength(1);
                        expect(_saidas[0]).toBe("[4, 8, 12]");
                    });

                    it('para cada, dicionário contendo listas com outros dicionários', async () => {
                        const retornoLexador = lexador.mapear(
                            [
                                `const dados = {`,
                                `    "funcionarios":[],`,
                                `    "areas":[`,
                                `        {`,
                                `            "codigo":"SD",`,
                                `            "nome":"Desenvolvimento de Software"`,
                                `        },`,
                                `        {`,
                                `            "codigo":"SM",`,
                                `            "nome":"Gerenciamento de Software"`,
                                `        },`,
                                `        {`,
                                `            "codigo":"UD",`,
                                `            "nome":"Designer de UI/UX"`,
                                `        }`,
                                `    ]`,
                                `}`,
                                'para cada area em dados.areas {',
                                '   escreva(area.codigo)',
                                '}'
                            ], -1);

                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toHaveLength(3);
                        expect(_saidas[0]).toBe("SD");
                        expect(_saidas[1]).toBe("SM");
                        expect(_saidas[2]).toBe("UD");
                    });

                    it('para cada, aninhamento misturando vetores e dicionários', async () => {
                        const retornoLexador = lexador.mapear([
                            'var reservasDeTomates = {',
                            '    "reserva de tomates 1": {',
                            '        "tomates": ["tomate", "tomate", "tomate", "tomate"],',
                            '        "quantidade": 4,',
                            '        "localizacao": "Zona A",',
                            '    },',
                            '    "reserva de tomates 2": {',
                            '        "tomates": ["tomate", "tomate"],',
                            '        "quantidade": 2,',
                            '        "localizacao": "Zona B",',
                            '    },',
                            '    "reserva de tomates 3": {',
                            '        "tomates": ["tomate", "tomate", "tomate"],',
                            '        "quantidade": 3,',
                            '        "localizacao": "Zona C",',
                            '    }',
                            '}',
                            'var reservas = reservasDeTomates.valores()',
                            'var todosTomates = []',
                            'para cada reserva de reservas {',
                            '    para cada tomate de reserva["tomates"] {',
                            '        todosTomates.adicionar(tomate)',
                            '    }',
                            '}',
                            'escreva(todosTomates)',
                        ], -1);

                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toHaveLength(1);
                        expect(_saidas[0]).toBe('["tomate", "tomate", "tomate", "tomate", "tomate", "tomate", "tomate", "tomate", "tomate"]');
                    });

                    it('para cada em carga dentro de função que monta vetor a partir de índice de parâmetro - issue 1225', async () => {
                        const retornoLexador = lexador.mapear(
                            [
                                'funcao encaixarNoMeio(compartimento, carga) {',
                                '    var resultado = [compartimento[0]]',
                                '    para cada item em carga {',
                                '        resultado.adicionar(item)',
                                '    }',
                                '    resultado.adicionar(compartimento[1])',
                                '    retorna resultado',
                                '}',
                                'escreva(encaixarNoMeio([15, 150], [45, 75, 35]))',
                            ], -1
                        );

                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toHaveLength(1);
                        expect(_saidas[0]).toBe('[15, 45, 75, 35, 150]');
                    });

                    it('Deve retornar o tipo correto do dado ao usar operador "tipo de"', async () => {
                        const retornoLexador = lexador.mapear(
                            [
                                'var dicionario = {"a": 1, "b": 2}',
                                'para cada {chave, valor} em dicionario {',
                                '    escreva(tipo de chave, tipo de valor)',
                                '}'
                            ], -1
                        );
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toHaveLength(2);
                        expect(_saidas[0]).toBe('texto número');
                        expect(_saidas[1]).toBe('texto número');
                    });
                });

                describe('Para tradicional', () => {
                    it('Trivial', async () => {
                        const saidasMensagens = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
                        const retornoLexador = lexador.mapear(['para (var i = 0; i < 10; i = i + 1) { escreva(i) }'], -1);
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                        interpretador.funcaoDeRetorno = (saida: any) => {
                            expect(saidasMensagens.includes(saida)).toBeTruthy();
                        };

                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                    });

                    it('para, com vetor declarado em escopo anterior', async () => {
                        const retornoLexador = lexador.mapear(
                            [
                                'var numeros = [1, 2, 3, 4]',
                                'var novaLista = []',
                                'para (var i = 0; i < numeros.tamanho(); i++) {',
                                '    var novoNumero = numeros[i] * 2',
                                '    novaLista.adicionar(novoNumero)',
                                '}',
                                'escreva(novaLista)',
                            ], -1
                        );

                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toHaveLength(1);
                        expect(_saidas[0]).toBe('[2, 4, 6, 8]');
                    });

                    it('Para com retorno pelo escopo', async () => {
                        const retornoLexador = lexador.mapear(
                            [
                                'var teste = para (var i = 0; i < 10; i = i + 1) {',
                                '    se (i == 5) { sustar; }',
                                '    retorna i ** i',
                                '}',
                                'escreva(teste)'
                            ], -1);

                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toHaveLength(1);
                        expect(_saidas[0]).toBe("[1, 1, 4, 27, 256]");
                    });

                    it('Para com decremento', async () => {
                        const retornoLexador = lexador.mapear(
                            [
                                'const castelo = [[0,0,0], [0,0,0], [1,0,0]]',
                                'funcao acheAPrincesa(castelo) {',
                                '    var andares = []',
                                '    const ta = castelo.tamanho() - 1;',
                                '    para var i = ta; i >= 0; i-- {',
                                '        var conteudoAndar = 0',
                                '        para var j = 0; j < castelo[i].tamanho(); j++ {',
                                '            se castelo[i][j] == 1 {',
                                '                conteudoAndar = 1',
                                '                sustar',
                                '            }',
                                '        }',
                                '        se conteudoAndar > 0 {',
                                '            andares.adicionar("princesa")',
                                '        } senão {',
                                '            andares.adicionar(0)',
                                '        }',
                                '    }',
                                '    retorna andares',
                                '}',
                                'escreva(acheAPrincesa(castelo))'
                            ], -1);

                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toHaveLength(1);
                    });

                    it('Para com aninhamento', async () => {
                        const retornoLexador = lexador.mapear(
                            [
                                'var castelo = [[0, 1, 0], [0, 0, 0], [0, 0, 0]]',
                                'para (var i = 0; i < castelo.tamanho(); i++) {',
                                '    para (var j = 0; j < castelo[i].tamanho(); j++) {',
                                '        se (castelo[i][j] == 1) {',
                                '            castelo[i][j] = \'princesa\'',
                                '        }',
                                '    }',
                                '}',
                                'escreva(castelo)'
                            ], -1);

                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toHaveLength(1);
                    });
                });
            });

            describe('Classes', () => {
                it('Trivial', async () => {
                    const saidasMensagens = ['Correndo Loucamente', 'Au Au Au Au', 'Classe: OK!'];
                    const codigo = [
                        'classe Animal {',
                        '    correr() {',
                        "        escreva('Correndo Loucamente')",
                        '    }',
                        '}',
                        'classe Cachorro herda Animal {',
                        '    latir() {',
                        "        escreva('Au Au Au Au')",
                        '    }',
                        '}',
                        'var nomeDoCachorro = Cachorro()',
                        'nomeDoCachorro.correr()',
                        'nomeDoCachorro.latir()',
                        "escreva('Classe: OK!')",
                    ];

                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saidasMensagens.includes(saida)).toBeTruthy();
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Propriedade tipada em bloco protegido da superclasse é inicializada com valor padrão', async () => {
                    const _saidas: string[] = [];
                    const codigo = [
                        'classe Animal {',
                        '    protegido {',
                        '        energia: numero',
                        '    }',
                        '}',
                        'classe Cachorro herda Animal {',
                        '    comer() {',
                        '        isto.energia += 10',
                        '    }',
                        '    mostrarEnergia() {',
                        '        escreva("Au Au ${isto.energia}")',
                        '    }',
                        '}',
                        'var c = Cachorro()',
                        'c.comer()',
                        'c.mostrarEnergia()',
                    ];

                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        _saidas.push(saida);
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('Au Au 10');
                });

                it('Chamada de método com `super`, trivial', async () => {
                    const _saidas: string[] = [];
                    const codigo = [
                        'classe A {',
                        '  data(data) {',
                        '    escreva(data);',
                        '  }',
                        '}',
                        'classe B herda A {',
                        '  construtor(data) {',
                        '    super.data(data);',
                        '  }',
                        '}',
                        'var a = B("13/12/1981");',
                    ];

                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        _saidas.push(saida);
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas[0]).toEqual('13/12/1981');
                });

                it('Chamada de método com `super` e definição de propriedade com `isto`', async () => {
                    const _saidas: string[] = [];
                    const codigo = [
                        'classe A {',
                        '  dataA: texto',
                        '  construtor() {',
                        "    isto.dataA = '01/01/2001'",
                        '  }',
                        '  data(data1) {',
                        '    escreva(isto.dataA + " - ", data1)',
                        '  }',
                        '}',
                        'classe B herda A {',
                        '  construtor(data) {',
                        '    super();',
                        '    super.data(data);',
                        '  }',
                        '}',
                        'var a = B("13/12/1981");',
                    ];

                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        _saidas.push(saida);
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas[0]).toBe('01/01/2001 -  13/12/1981');
                });

                it('Construtor', async () => {
                    const codigo = [
                        'classe Quadrado {',
                        '  lado: número',
                        '  construtor(lado) {',
                        '    isto.lado = lado',
                        '  }',
                        '  area() {',
                        '    retorna isto.lado * isto.lado',
                        '  }',
                        '  perimetro() {',
                        '    retorna 4 * isto.lado',
                        '  }',
                        '}',
                        'var q1 = Quadrado(10)',
                        'escreva(q1.area())',
                        'escreva(q1.perimetro())',
                    ];

                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Teste de tipo', async () => {
                    let _saidas = "";
                    interpretador.funcaoDeRetorno = (saida: string) => {
                        _saidas += saida;
                    }

                    const retornoLexador = lexador.mapear(
                        [
                            'classe Artigo {',
                            '  id: numero',
                            '  titulo: texto',
                            '  conteudo: texto',
                            '}',
                            'escreva(Artigo)'
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas.length).toBeGreaterThan(0);
                });

                it('Interpolação com `isto`', async () => {
                    let _saidas = "";
                    interpretador.funcaoDeRetorno = (saida: string) => {
                        _saidas += saida;
                    }

                    const retornoLexador = lexador.mapear(
                        [
                            'classe Vendedor {',
                            '  nome: texto',
                            '  construtor(nome) {',
                            '    isto.nome = nome',
                            '  }',
                            '  recebaCliente() {',
                            '    escreva("Olá, meu nome é ${isto.nome}, como posso lhe ajudar?")',
                            '  }',
                            '}',
                            'var vendedor = Vendedor("Fernando")',
                            'vendedor.recebaCliente()',
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas.length).toBeGreaterThan(0);
                    expect(_saidas).toBe("Olá, meu nome é Fernando, como posso lhe ajudar?");
                });

                it('Incremento e decremento com `isto`', async () => {
                    let _saidas = "";
                    interpretador.funcaoDeRetorno = (saida: string) => {
                        _saidas += saida;
                    }

                    const retornoLexador = lexador.mapear(
                        [
                            'classe Carteira {',
                            '  saldo: numero',
                            '  construtor() {',
                            '    isto.saldo = 100',
                            '  }',
                            '  depositar(dinheiro) {',
                            '    isto.saldo += dinheiro ',
                            '  }',
                            '}',
                            'var carteira = Carteira();',
                            'carteira.depositar(200)',
                            'escreva(carteira.saldo);'
                        ],
                        -1
                    );

                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toBe('300');
                });

                it('Introspecção de método de primitiva em propriedade', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'classe Teste {',
                            '    nome: texto;',
                            '}',
                            'var t = Teste()',
                            't.nome = "Fernando"',
                            'escreva(t.nome.tamanho)'
                        ],
                        -1
                    );

                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                });

                it('Semântica de referência - duas variáveis apontam para a mesma instância', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'classe Contador {',
                            '  valor: numero',
                            '  construtor() {',
                            '    isto.valor = 0',
                            '  }',
                            '  incrementar() {',
                            '    isto.valor += 1',
                            '  }',
                            '}',
                            'var a = Contador()',
                            'var b = a',
                            'b.incrementar()',
                            'escreva(a.valor)',
                        ],
                        -1
                    );

                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('1');
                });

                it('Instância retornada de função preserva referência no montão', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'classe Pessoa {',
                            '  nome: texto',
                            '  construtor(nome) {',
                            '    isto.nome = nome',
                            '  }',
                            '}',
                            'funcao criarPessoa(nome) {',
                            '  retorna Pessoa(nome)',
                            '}',
                            'var p = criarPessoa("Maria")',
                            'escreva(p.nome)',
                        ],
                        -1
                    );

                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('Maria');
                });

                it('Instância criada em escopo interno (se) e atribuída a variável externa permanece válida', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'classe Produto {',
                            '  nome: texto',
                            '  preco: numero',
                            '  construtor(nome, preco) {',
                            '    isto.nome = nome',
                            '    isto.preco = preco',
                            '  }',
                            '}',
                            'var produto',
                            'se (verdadeiro) {',
                            '  produto = Produto("Notebook", 2500)',
                            '}',
                            'escreva(produto.nome)',
                            'escreva(produto.preco)',
                        ],
                        -1
                    );

                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(2);
                    expect(_saidas[0]).toBe('Notebook');
                    expect(_saidas[1]).toBe('2500');
                });

                it('Instância criada em escopo interno (enquanto) e atribuída a variável externa permanece válida', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'classe Contador {',
                            '  valor: numero',
                            '  construtor(valorInicial) {',
                            '    isto.valor = valorInicial',
                            '  }',
                            '}',
                            'var contador',
                            'var i = 0',
                            'enquanto (i < 1) {',
                            '  contador = Contador(10)',
                            '  i = i + 1',
                            '}',
                            'escreva(contador.valor)',
                        ],
                        -1
                    );

                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('10');
                });
            });

            describe('Polimorfismo de métodos', () => {
                it('Despacho por aridade - métodos com quantidades diferentes de parâmetros', async () => {
                    const codigo = [
                        'classe Calculadora {',
                        '    somar(a: número) {',
                        '        retorna a',
                        '    }',
                        '    somar(a: número, b: número) {',
                        '        retorna a + b',
                        '    }',
                        '}',
                        'var calc = Calculadora()',
                        'escreva(calc.somar(5))',
                        'escreva(calc.somar(3, 7))',
                    ];

                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(2);
                    expect(_saidas[0]).toBe('5');
                    expect(_saidas[1]).toBe('10');
                });

                it('Despacho por tipo - mesma aridade, tipos diferentes', async () => {
                    const codigo = [
                        'classe Impressora {',
                        '    imprimir(valor: texto) {',
                        '        escreva("Texto: " + valor)',
                        '    }',
                        '    imprimir(valor: número) {',
                        '        escreva("Número: " + texto(valor))',
                        '    }',
                        '}',
                        'var imp = Impressora()',
                        'imp.imprimir("olá")',
                        'imp.imprimir(42)',
                    ];

                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(2);
                    expect(_saidas[0]).toBe('Texto: olá');
                    expect(_saidas[1]).toBe('Número: 42');
                });

                it('Correspondência com curinga - parâmetro tipado tem prioridade sobre não-tipado', async () => {
                    const codigo = [
                        'classe Processador {',
                        '    processar(valor: texto) {',
                        '        escreva("texto: " + valor)',
                        '    }',
                        '    processar(valor) {',
                        '        escreva("genérico: " + texto(valor))',
                        '    }',
                        '}',
                        'var proc = Processador()',
                        'proc.processar("teste")',
                        'proc.processar(123)',
                    ];

                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(2);
                    expect(_saidas[0]).toBe('texto: teste');
                    expect(_saidas[1]).toBe('genérico: 123');
                });

                it('Compatibilidade numérica - inteiro compatível com número', async () => {
                    const codigo = [
                        'classe Conversor {',
                        '    converter(valor: inteiro) {',
                        '        escreva("inteiro: " + texto(valor))',
                        '    }',
                        '    converter(valor: texto) {',
                        '        escreva("texto: " + valor)',
                        '    }',
                        '}',
                        'var conv = Conversor()',
                        'conv.converter(42)',
                        'conv.converter("olá")',
                    ];

                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(2);
                    expect(_saidas[0]).toBe('inteiro: 42');
                    expect(_saidas[1]).toBe('texto: olá');
                });

                it('Sobrecarga de construtores', async () => {
                    const codigo = [
                        'classe Ponto {',
                        '    x: número',
                        '    y: número',
                        '    construtor(x: número, y: número) {',
                        '        isto.x = x',
                        '        isto.y = y',
                        '    }',
                        '    construtor(valor: número) {',
                        '        isto.x = valor',
                        '        isto.y = valor',
                        '    }',
                        '}',
                        'var p1 = Ponto(3, 4)',
                        'var p2 = Ponto(5)',
                        'escreva(p1.x)',
                        'escreva(p1.y)',
                        'escreva(p2.x)',
                        'escreva(p2.y)',
                    ];

                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(4);
                    expect(_saidas[0]).toBe('3');
                    expect(_saidas[1]).toBe('4');
                    expect(_saidas[2]).toBe('5');
                    expect(_saidas[3]).toBe('5');
                });

                it('Herança com polimorfismo - subclasse adiciona sobrecargas a métodos herdados', async () => {
                    const codigo = [
                        'classe Base {',
                        '    cumprimentar(nome: texto) {',
                        '        escreva("Olá, " + nome)',
                        '    }',
                        '}',
                        'classe Derivada herda Base {',
                        '    cumprimentar(nome: texto, sobrenome: texto) {',
                        '        escreva("Olá, " + nome + " " + sobrenome)',
                        '    }',
                        '}',
                        'var d = Derivada()',
                        'd.cumprimentar("João")',
                        'd.cumprimentar("João", "Silva")',
                    ];

                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(2);
                    expect(_saidas[0]).toBe('Olá, João');
                    expect(_saidas[1]).toBe('Olá, João Silva');
                });

                it('Herança com sobrescrita de assinatura específica', async () => {
                    const codigo = [
                        'classe Base {',
                        '    processar(valor: texto) {',
                        '        escreva("base-texto: " + valor)',
                        '    }',
                        '    processar(valor: número) {',
                        '        escreva("base-número: " + texto(valor))',
                        '    }',
                        '}',
                        'classe Derivada herda Base {',
                        '    processar(valor: texto) {',
                        '        escreva("derivada-texto: " + valor)',
                        '    }',
                        '}',
                        'var d = Derivada()',
                        'd.processar("teste")',
                        'd.processar(99)',
                    ];

                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(2);
                    expect(_saidas[0]).toBe('derivada-texto: teste');
                    expect(_saidas[1]).toBe('base-número: 99');
                });

                it('Método único - compatibilidade retroativa', async () => {
                    const codigo = [
                        'classe Simples {',
                        '    saudar() {',
                        '        escreva("Olá mundo")',
                        '    }',
                        '}',
                        'var s = Simples()',
                        's.saudar()',
                    ];

                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('Olá mundo');
                });

                it('Erro quando nenhuma sobrecarga corresponde', async () => {
                    const codigo = [
                        'classe Estrita {',
                        '    executar(valor: texto) {',
                        '        escreva(valor)',
                        '    }',
                        '    executar(a: número, b: número) {',
                        '        escreva(a + b)',
                        '    }',
                        '}',
                        'var est = Estrita()',
                        'est.executar(verdadeiro)',
                    ];

                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(1);
                    expect(retornoInterpretador.erros[0].erroInterno.mensagem).toContain('sobrecarga');
                });
            });

            describe('Declaração e chamada de funções', () => {
                it('Aglutinação de argumentos', async () => {
                    const codigo = ['função teste(...argumentos) {', '   escreva(argumentos)', '}', 'teste(1, 2, 3)'];

                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it("Chamada de função com retorno 'vazio'", async () => {
                    const codigo = [
                        'funcao executar(valor1, valor2): vazio {',
                        '    var resultado = valor1 + valor2',
                        '}',
                        'escreva(executar(1, 2))',
                    ];

                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('nulo');
                });

                it("Chamada de função com retorno 'qualquer'", async () => {
                    const codigo = [
                        'funcao executar(valor1, valor2): qualquer {',
                        '    var resultado = valor1 + valor2',
                        '    retorna resultado',
                        '}',
                        'escreva(executar(1, 2))',
                    ];

                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('3');
                });

                describe('Tipos anotados e retorno implícito (issue #1513)', () => {
                    const executar = async (codigo: string[]) => {
                        const retornoLexador = lexador.mapear(codigo, -1);
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(
                            retornoLexador,
                            -1
                        );
                        return await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                    };

                    it('retorno anotado como inteiro converte o valor retornado', async () => {
                        const retornoInterpretador = await executar([
                            'funcao soma(a, b): inteiro { retorna a + b }',
                            'escreva(soma(1.5, 2))',
                        ]);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toEqual(['3']);
                    });

                    it('parâmetro anotado como inteiro converte número real', async () => {
                        const retornoInterpretador = await executar([
                            'funcao f(x: inteiro) { retorna x }',
                            'escreva(f(2.7))',
                        ]);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toEqual(['2']);
                    });

                    it('texto passado para parâmetro inteiro gera erro', async () => {
                        const retornoInterpretador = await executar([
                            'funcao soma(a: inteiro, b: inteiro) { retorna a + b }',
                            'var v = ["trocado"]',
                            'escreva(soma(v[0], 1))',
                        ]);

                        expect(retornoInterpretador.erros).toHaveLength(1);
                        expect(retornoInterpretador.erros[0].erroInterno.mensagem).toBe(
                            "O argumento 'a' da função 'soma' é do tipo 'inteiro' e não pode receber um valor do tipo 'texto'."
                        );
                        expect(_saidas).toHaveLength(0);
                    });

                    it('número passado para parâmetro lógico gera erro', async () => {
                        const retornoInterpretador = await executar([
                            'funcao f(x: lógico) { retorna x }',
                            'var v = [1]',
                            'escreva(f(v[0]))',
                        ]);

                        expect(retornoInterpretador.erros).toHaveLength(1);
                        expect(retornoInterpretador.erros[0].erroInterno.mensagem).toContain(
                            "é do tipo 'lógico' e não pode receber um valor do tipo 'número'"
                        );
                    });

                    it('retorno de tipo incompatível gera erro', async () => {
                        const retornoInterpretador = await executar([
                            'funcao f(x): inteiro { retorna x }',
                            'escreva(f("abc"))',
                        ]);

                        expect(retornoInterpretador.erros).toHaveLength(1);
                        expect(retornoInterpretador.erros[0].erroInterno.mensagem).toBe(
                            "A função 'f' deve retornar um valor do tipo 'inteiro', mas retornou um valor do tipo 'texto'."
                        );
                    });

                    it('retorno de tipo incompatível dentro de bloco aninhado gera erro', async () => {
                        const retornoInterpretador = await executar([
                            'funcao f(x): inteiro {',
                            '    se (verdadeiro) {',
                            '        retorna x',
                            '    }',
                            '}',
                            'escreva(f("abc"))',
                        ]);

                        expect(retornoInterpretador.erros).toHaveLength(1);
                        expect(retornoInterpretador.erros[0].erroInterno.mensagem).toContain(
                            "deve retornar um valor do tipo 'inteiro'"
                        );
                    });

                    it('qualquer valor retornado é convertido para texto', async () => {
                        const retornoInterpretador = await executar([
                            'funcao f(x): texto { retorna x }',
                            'escreva(f(verdadeiro) + "!")',
                            'escreva(f(12) + "!")',
                        ]);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toEqual(['verdadeiro!', '12!']);
                    });

                    it('método de classe com retorno anotado converte o valor retornado', async () => {
                        const retornoInterpretador = await executar([
                            'classe A {',
                            '    m(x): inteiro { retorna x }',
                            '}',
                            'escreva(A().m(2.9))',
                        ]);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toEqual(['2']);
                    });

                    it('função sem retorna devolve nulo, e não a última expressão', async () => {
                        const retornoInterpretador = await executar([
                            'funcao a(): texto { "abc" }',
                            'funcao c(): texto {',
                            '    var t = "zz"',
                            '    t',
                            '}',
                            'funcao d() { 1 + 2 }',
                            'escreva(a())',
                            'escreva(c())',
                            'escreva(d())',
                        ]);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toEqual(['nulo', 'nulo', 'nulo']);
                    });

                    it('função de corpo vazio ou terminado em laço é igual a nulo', async () => {
                        const retornoInterpretador = await executar([
                            'funcao g(): texto { }',
                            'funcao h() {',
                            '    para (var i = 0; i < 2; i++) { }',
                            '}',
                            'escreva(g())',
                            'escreva(g() == nulo)',
                            'var a = g()',
                            'escreva(a == nulo)',
                            'escreva(h() == nulo)',
                        ]);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toEqual(['nulo', 'verdadeiro', 'verdadeiro', 'verdadeiro']);
                    });

                    it('escreva de função anotada mostra o tipo de retorno', async () => {
                        const retornoInterpretador = await executar([
                            'funcao f(x: inteiro): inteiro { retorna x }',
                            'escreva(f)',
                        ]);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toEqual([
                            '<função nome=f argumentos=<x: inteiro> retorna=<inteiro> />',
                        ]);
                    });
                });

                it('Chamada de função com definição de tipos inteiros e retorno texto', async () => {
                    const codigo = [
                        'funcao executar(valor1: inteiro, valor2: inteiro): texto {',
                        '   retorna valor1 + valor2',
                        '}',
                        'escreva(executar(1, 2))',
                    ];

                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saida).toEqual('3');
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Chamada de função com retorno de vetor', async () => {
                    const codigo = ['funcao executar() {', "   retorna [1, 2, '3']", '}', 'escreva(executar())'];

                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe("[1, 2, '3']");
                });

                it('Chamada de função com inferência de tipos na passagem de parametros', async () => {
                    const codigo = [
                        'funcao escreverMensagem(vetor) {',
                        "   se (vetor.inclui('mundo')) {",
                        '       escreva(vetor);',
                        '   }',
                        '}',
                        'escreverMensagem(["Olá", "mundo"]);',
                    ];

                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saida).toEqual('["Olá", "mundo"]');
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Múltiplas chamadas de função com retorna em se, chamadas como declaração', async () => {
                    const codigo = [
                        'funcao imprimirIgual(operandos) {',
                        '    escreva(numero(operandos[0]) == numero(operandos[1]))',
                        '}',
                        'funcao testar(painel) {',
                        '    se painel.inclui("=") {',
                        '        retorna imprimirIgual(painel.dividir("="))',
                        '    }',
                        '}',
                        'testar("1=1")',
                        'testar("1=2")',
                    ];

                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const saidas: string[] = [];
                    interpretador.funcaoDeRetorno = (saida: any) => {
                        saidas.push(saida);
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(saidas).toHaveLength(2);
                    expect(saidas[0]).toBe('verdadeiro');
                    expect(saidas[1]).toBe('falso');
                });

                it('Chamada de função com retorna vazio e comandos após retorna', async () => {
                    const codigo = [
                        'funcao mostreAlgo() {',
                        '    retorna',
                        '    escreva("Escrevendo algo.")',
                        '}',
                        'mostreAlgo()'
                    ];

                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Chamada de função primitiva com parâmetro nulo', async () => {
                    const codigo = [
                        'var frutas = ["maçã", "banana", "morango", "laranja", "uva"]',
                        'var alimentos = frutas.encaixar(0, 3, nulo, verdadeiro);',
                        'escreva(alimentos);',
                    ];

                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saida).toEqual('["maçã", "banana", "morango"]');
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Definição de chamadas e funções anônimas', async () => {
                    const codigo = [
                        'escreva((função (...argumentos) {',
                        '   retorna argumentos',
                        '})(1, 2, 3))'
                    ];

                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('[1, 2, 3]');
                });

                describe('Espalhamento (...)', () => {
                    it('Espalhamento coleta todos os argumentos em vetor', async () => {
                        const codigo = [
                            'função soma(...nums) {',
                            '   var total = 0',
                            '   para cada n em nums {',
                            '       total = total + n',
                            '   }',
                            '   retorna total',
                            '}',
                            'escreva(soma(1, 2, 3, 4))',
                        ];

                        const retornoLexador = lexador.mapear(codigo, -1);
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toHaveLength(1);
                        expect(_saidas[0]).toBe('10');
                    });

                    it('Espalhamento com parâmetros posicionais antes', async () => {
                        const codigo = [
                            'função primeiro_e_resto(a, ...resto) {',
                            '   escreva(a)',
                            '   escreva(resto)',
                            '}',
                            'primeiro_e_resto(1, 2, 3)',
                        ];

                        const retornoLexador = lexador.mapear(codigo, -1);
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toHaveLength(2);
                        expect(_saidas[0]).toBe('1');
                        expect(_saidas[1]).toBe('[2, 3]');
                    });

                    it('Espalhamento com zero argumentos extras resulta em vetor vazio', async () => {
                        const codigo = [
                            'função teste(a, ...resto) {',
                            '   escreva(resto)',
                            '}',
                            'teste(42)',
                        ];

                        const retornoLexador = lexador.mapear(codigo, -1);
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                        const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toHaveLength(1);
                        expect(_saidas[0]).toBe('[]');
                    });
                });

                it('Fibonacci', async () => {
                    const _saidas: string[] = [];
                    const codigo = [
                        'função fibonacci(n) {',
                        '    se (n == 0) {',
                        '      retorna(0);',
                        '    }',
                        '    se (n == 1) {',
                        '      retorna(1);',
                        '    }',
                        '    var n1 = n - 1;',
                        '    var n2 = n - 2;',
                        '    var f1 = fibonacci(n1);',
                        '    var f2 = fibonacci(n2);',
                        '    retorna(f1 + f2);',
                        '}',
                        'var a = fibonacci(0);',
                        'escreva(a);',
                        'a = fibonacci(1);',
                        'escreva(a);',
                        'a = fibonacci(2);',
                        'escreva(a);',
                        'a = fibonacci(3);',
                        'escreva(a);',
                        'a = fibonacci(4);',
                        'escreva(a);',
                        'a = fibonacci(5);',
                        'escreva(a);',
                    ];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        _saidas.push(saida);
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Número repetido (com retorna)', async () => {
                    const codigo = [
                        'funcao temDigitoRepetido(num) {',
                        '    var str = texto(num);',
                        '    para (var i = 1; i < tamanho(str); i++) {',
                        '      se (str[i] != str[0]) {',
                        '        retorna falso;',
                        '      }',
                        '    }',
                        '    retorna verdadeiro;',
                        '}',
                        'escreva(temDigitoRepetido(123));',
                    ];

                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saida).toEqual('falso');
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Número repetido (com sustar)', async () => {
                    const codigo = [
                        'funcao temDigitoRepetido(num) {',
                        '    var str = texto(num);',
                        '    para (var i = 1; i < tamanho(str); i++) {',
                        '      se (str[i] != str[0]) {',
                        '        sustar;',
                        '      }',
                        '    }',
                        '    retorna verdadeiro;',
                        '}',
                        'escreva(temDigitoRepetido(123));',
                    ];

                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saida).toEqual('verdadeiro');
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Função que retorna função', async () => {
                    const retornoLexador = lexador.mapear([
                        "funcao some(a, b) {",
                        "  retorna a + b",
                        "}",
                        "funcao facaCurrying(minhaFuncao) {",
                        "  retorna funcao(a) {",
                        "    retorna funcao(b) {",
                        "      retorna minhaFuncao(a, b)",
                        "    }",
                        "  }",
                        "}",
                        "var someViaCurryng = facaCurrying(some)",
                        "escreva(someViaCurryng(1)(2))"
                    ], -1);

                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    expect(retornoAvaliadorSintatico.erros).toHaveLength(0);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('3');
                });

                it('deve lançar erro ao chamar função sem todos os parâmetros obrigatórios', async () => {
                    const retornoLexador = lexador.mapear([
                        'funcao saudacao(nome, sobrenome) {',
                        '    escreva("Olá, " + nome + " " + sobrenome)',
                        '}',
                        'saudacao("Victor")',
                    ], -1);

                    const retornoAvaliadorSintatico = await avaliadorSintatico
                        .analisar(retornoLexador, -1);

                    expect(retornoAvaliadorSintatico.erros).toHaveLength(0);

                    const retornoInterpretador = await interpretador
                        .interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(1);
                });
            });

            describe('Entrada e saída', () => {
                it('escreva e leia na mesma linha', async () => {
                    // Aqui vamos simular a resposta para uma variável de `leia()`.
                    const respostas = ['5'];
                    interpretador.interfaceEntradaSaida = {
                        question: (mensagem: string, callback: Function) => {
                            callback(respostas.shift());
                        },
                    };

                    const retornoLexador = lexador.mapear(
                        [
                            'escreva("Você digitou " + leia("Digite alguma coisa: "))'
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe("Você digitou 5");
                });

                it('Enquanto (verdadeiro) e Sustar', async () => {
                    const saidasMensagens = ['opção invalida', 'opção invalida', 'resultado 4'];
                    // Aqui vamos simular a resposta para cinco variáveis de `leia()`.
                    const respostas = ['5', '5', '5', '4', '4'];
                    interpretador.interfaceEntradaSaida = {
                        question: (mensagem: string, callback: Function) => {
                            callback(respostas.shift());
                        },
                    };

                    const codigo = [
                        'var n1 = 1;',
                        'var n2 = 1;',
                        'var resultado = 0',
                        'var n1 = numero(leia("teste 1"));',
                        'enquanto verdadeiro {',
                        '    var menu = leia("Digite a opção: 1 - Multiplicacao / 2 - Divisao / 3 - Soma / 4 - Subtração");',
                        '    se menu == "1" {',
                        '        resultado = n1 * n2;',
                        '        sustar;',
                        '    } senao se menu == "2" {',
                        '        resultado = n1 / n2;',
                        '        sustar;',
                        '    } senao se menu == "3" {',
                        '        resultado = n1 + n2;',
                        '        sustar;',
                        '    } senao se menu == "4" {',
                        '        resultado = n1 - n2;',
                        '        sustar;',
                        '    } senao {',
                        '        escreva("opção invalida");',
                        '    }',
                        '}',
                        'escreva("resultado " + resultado);',
                    ];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saidasMensagens.includes(saida)).toBeTruthy();
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Dias de vida', async () => {
                    // Aqui vamos simular a resposta para uma variável de `leia()`.
                    const respostas = ['38'];
                    interpretador.interfaceEntradaSaida = {
                        question: (mensagem: string, callback: Function) => {
                            callback(respostas.shift());
                        },
                    };

                    const codigo = [
                        'var n1 = inteiro(leia("digite sua idade"));',
                        'var n2 = (365*n1);',
                        'escreva("Você tem " +n2+" dias de vida");',
                    ];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saida).toEqual('Você tem 13870 dias de vida');
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('leia().dividir() - encadeamento direto de método em leia()', async () => {
                    const respostas = ['hello world'];
                    interpretador.interfaceEntradaSaida = {
                        question: (mensagem: string, callback: Function) => {
                            callback(respostas.shift());
                        },
                    };

                    const codigo = [
                        'var s = leia().dividir(" ")',
                        'var a = s[0]',
                        'var b = s[1]',
                        'escreva("${a} ${b}")',
                    ];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('hello world');
                });

                it('escreva() de dicionários com vetores aninhados não deve escrever metadados de vetor', async () => {
                    const codigo = [
                        'var reservasDeBananas = {',
                        '    "reserva de bananas 1": ["banana", "banana", "banana", "banana"],',
                        '    "reserva de bananas 2 ": ["banana", "banana"],',
                        '    "reserva de bananas 3 ": ["banana", "banana", "banana"],',
                        '}',
                        'var nomesDeReservas = reservasDeBananas.chaves()',
                        'para cada nomeDeReserva de nomesDeReservas {',
                        '    var tomates = reservasDeBananas[nomeDeReserva].mapear(funcao() {',
                        '        retorna "tomate"',
                        '    })',
                        '    reservasDeBananas[nomeDeReserva] = tomates',
                        '}',
                        'escreva(reservasDeBananas)',
                    ];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe("{\"reserva de bananas 1\": [\"tomate\", \"tomate\", \"tomate\", \"tomate\"], \"reserva de bananas 2 \": [\"tomate\", \"tomate\"], \"reserva de bananas 3 \": [\"tomate\", \"tomate\", \"tomate\"]}")
                });
            });

            describe('Métodos de primitivas com dependência no interpretador', () => {
                describe('Dicionários', () => {
                    it('Todas as primitivas de dicionário', async () => {
                        const retornoLexador = lexador.mapear(
                            [
                                `var meuDicionario = {"a": 1, "b": 2, "c": 3}`,
                                `escreva(meuDicionario.chaves())`,
                                `escreva(meuDicionario.valores())`,
                                `escreva(meuDicionario.itens())`,
                                `escreva(meuDicionario.contém("f"))`,
                                `escreva(meuDicionario.remover("c"))`,
                            ],
                            -1
                        );

                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                        const _saidas: string[] = [];

                        interpretador.funcaoDeRetorno = (saida: string) => {
                            _saidas.push(saida);
                        };

                        const retornoInterpretador = await interpretador.interpretar(
                            retornoAvaliadorSintatico.declaracoes
                        );

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toHaveLength(5);
                        expect(_saidas[0]).toEqual('["a", "b", "c"]');
                        expect(_saidas[1]).toEqual('[1, 2, 3]');
                        expect(_saidas[2]).toEqual('[(\"a\", 1), (\"b\", 2), (\"c\", 3)]');
                        expect(_saidas[3]).toEqual('falso');
                        expect(_saidas[4]).toEqual('verdadeiro');
                    });

                    it('Obter valores do dicionário dentro de outro dicionário', async () => {
                        const retornoLexador = lexador.mapear(
                            [
                                `var planos = {`,
                                `"base secreta": "Lua Oculta",`,
                                `"armas": {`,
                                `"tipo": "blaster 72",`,
                                `"tempo de recuo": 120,`,
                                `},`,
                                `"defesa": "campo energético",`,
                                `"duracao de ataque": 700`,
                                `}`,
                                `var dados = planos.valores()`,
                                `escreva(dados)`
                            ],
                            -1
                        );

                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                        const saidas: string[] = ["['Lua Oculta', {\"tipo\":\"blaster 72\",\"tempo de recuo\":120}, 'campo energético', 700]"];

                        interpretador.funcaoDeRetorno = (saida: string) => {
                            saidas.push(saida);
                        };

                        const retornoInterpretador = await interpretador.interpretar(
                            retornoAvaliadorSintatico.declaracoes
                        );

                        expect(retornoInterpretador.erros).toHaveLength(0);
                    });

                    it('Encadeamento de métodos de dicionário (chaves().tamanho())', async () => {
                        const retornoLexador = lexador.mapear(
                            [
                                `const d = { "a": 1, "b": 2 }`,
                                `escreva(d.chaves().tamanho())`,
                            ],
                            -1
                        );

                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                        const saidas: string[] = [];

                        interpretador.funcaoDeRetorno = (saida: string) => {
                            saidas.push(saida);
                        };

                        const retornoInterpretador = await interpretador.interpretar(
                            retornoAvaliadorSintatico.declaracoes
                        );

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(saidas).toHaveLength(1);
                        expect(saidas[0]).toEqual('2');
                    });
                });

                describe('Vetores ou listas', () => {
                    it('ordenar() de vetor com parâmetro função', async () => {
                        const retornoLexador = lexador.mapear(
                            [
                                'var numeros = [4, 2, 12, 8];',
                                'numeros.ordenar(funcao(a, b) {',
                                '    retorna b - a;',
                                '});',
                                'escreva(numeros);',
                            ],
                            -1
                        );
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                        const retornoInterpretador = await interpretador.interpretar(
                            retornoAvaliadorSintatico.declaracoes
                        );

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toHaveLength(1);
                        expect(_saidas[0]).toEqual('[12, 8, 4, 2]');
                    });

                    it('ordenar() em variável local com valor de parâmetro vetor (issue 1216)', async () => {
                        const retornoLexador = lexador.mapear(
                            [
                                'funcao ordenarConvidados(convidados) {',
                                '    var resultado = convidados',
                                '    resultado.ordenar(funcao(a, b) {',
                                '        retorna tamanho(a) - tamanho(b)',
                                '    })',
                                '    retorna resultado',
                                '}',
                                'escreva(ordenarConvidados(["Joao", "Ana", "Beatriz"]))',
                            ],
                            -1
                        );
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                        const retornoInterpretador = await interpretador.interpretar(
                            retornoAvaliadorSintatico.declaracoes
                        );

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toHaveLength(1);
                        expect(_saidas[0]).toEqual('["Ana", "Joao", "Beatriz"]');
                    });

                    it('função que retorna lista', async () => {
                        const retornoLexador = lexador.mapear(
                            [
                                "funcao retorneLista() {",
                                "var lista = []",

                                "retorna lista",
                                "}",

                                "escreva(retorneLista())"
                            ],
                            -1
                        );
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                        interpretador.funcaoDeRetorno = (saida: string) => {
                            expect(saida).toEqual('[]');
                        };

                        const retornoInterpretador = await interpretador.interpretar(
                            retornoAvaliadorSintatico.declaracoes
                        );

                        expect(retornoInterpretador.erros).toHaveLength(0);
                    });

                    describe('Compreensão de listas', () => {
                        it('Trivial', async () => {
                            const retornoLexador = lexador.mapear(
                                [
                                    'var lista = [1, 2, 3, 4, 5]',
                                    'var minhaListaCompreensao = [3 * x para cada x em lista] // Compreensão de listas para números pares',
                                    'escreva(minhaListaCompreensao)',
                                ],
                                -1
                            );
                            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(
                                retornoLexador,
                                -1
                            );

                            const retornoInterpretador = await interpretador.interpretar(
                                retornoAvaliadorSintatico.declaracoes
                            );

                            expect(retornoInterpretador.erros).toHaveLength(0);
                            expect(_saidas).toHaveLength(1);
                            expect(_saidas[0]).toBe('[3, 6, 9, 12, 15]');
                        });

                        it('Com filtro', async () => {
                            const retornoLexador = lexador.mapear(
                                [
                                    'var lista = [1, 2, 3, 4, 5]',
                                    'var minhaListaCompreensao = [x para cada x em lista se x % 2 == 0] // Compreensão de listas para números pares',
                                    'escreva(minhaListaCompreensao)',
                                ],
                                -1
                            );
                            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(
                                retornoLexador,
                                -1
                            );

                            const retornoInterpretador = await interpretador.interpretar(
                                retornoAvaliadorSintatico.declaracoes
                            );

                            expect(retornoInterpretador.erros).toHaveLength(0);
                            expect(_saidas).toHaveLength(1);
                            expect(_saidas[0]).toBe('[2, 4]');
                        });

                        it('Com filtro e expressão para resolução', async () => {
                            const retornoLexador = lexador.mapear(
                                [
                                    'var lista = [1, 2, 3, 4, 5]',
                                    'var minhaListaCompreensao = [x * 2 para cada x em lista se x % 2 == 0] // Compreensão de listas para números pares',
                                    'escreva(minhaListaCompreensao)',
                                ],
                                -1
                            );
                            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(
                                retornoLexador,
                                -1
                            );

                            const retornoInterpretador = await interpretador.interpretar(
                                retornoAvaliadorSintatico.declaracoes
                            );

                            expect(retornoInterpretador.erros).toHaveLength(0);
                            expect(_saidas).toHaveLength(1);
                            expect(_saidas[0]).toBe('[4, 8]');
                        });
                    });
                });

                describe('Textos', () => {
                    it('Dividir usando símbolo de quebra de linha', async () => {
                        const retornoLexador = lexador.mapear(
                            [
                                'var meuTexto = "a\nb\nc"',
                                "escreva(meuTexto.dividir('\n'))"
                            ],
                            -1
                        );
                        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                        const retornoInterpretador = await interpretador.interpretar(
                            retornoAvaliadorSintatico.declaracoes
                        );

                        expect(retornoInterpretador.erros).toHaveLength(0);
                        expect(_saidas).toHaveLength(1);
                        expect(_saidas[0]).toBe('["a", "b", "c"]');
                    });
                });
            });

            describe('Expressões Regulares', () => {
                it('Método substituir()', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'var str = "olá mundo, olá universo";',
                            'var novaStr = str.substituir(||/olá/g||, "oi");',
                            'escreva(novaStr);',
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saida).toEqual('oi mundo, oi universo');
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });
            });

            describe('Falhar', () => {
                it('Trivial', async () => {
                    const retornoLexador = lexador.mapear(
                        ["falhar 'teste de falha'"],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(
                        retornoAvaliadorSintatico.declaracoes
                    );

                    expect(retornoInterpretador.erros.length).toBe(1);
                    expect(retornoInterpretador.erros[0].erroInterno.mensagem).toBe('teste de falha');
                });

                it('Trivial com atribuição', async () => {
                    const retornoLexador = lexador.mapear(
                        ['var mensagem = "teste de falha"', 'falhar mensagem'],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(
                        retornoAvaliadorSintatico.declaracoes
                    );

                    expect(retornoInterpretador.erros.length).toBe(1);
                    expect(retornoInterpretador.erros[0].erroInterno.mensagem).toBe('teste de falha');
                });
            });

            describe('Asserção', () => {
                it('Sem parênteses não falha quando condição é verdadeira', async () => {
                    const retornoLexador = lexador.mapear(['asserção verdadeiro'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Com parênteses falha quando condição é falsa', async () => {
                    const retornoLexador = lexador.mapear(['asserção(falso)'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(1);
                    expect(retornoInterpretador.erros[0].erroInterno.mensagem).toBe('A asserção falhou.');
                });

                it('Com mensagem customizada propaga texto', async () => {
                    const retornoLexador = lexador.mapear(['asserção(2 < 1, "falhou")'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(1);
                    expect(retornoInterpretador.erros[0].erroInterno.mensagem).toBe('falhou');
                });

                it('Com mensagem customizada não falha quando condição é verdadeira', async () => {
                    const retornoLexador = lexador.mapear(['asserção(2 > 1, "não deve falhar")'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });
            });

            describe('Retornos externos', () => {
                it('Literal devolvido em retorno de função', async () => {
                    const retornoLexador = lexador.mapear([
                        'funcao acheAPrincesa(castelo) { retorna [25] }',
                        'acheAPrincesa([1])'
                    ], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(retornoInterpretador.resultado.length).toBeGreaterThan(0);
                });
            });

            describe('Tendo ... Como', () => {
                it('Trivial, sem finalizar() definido', async () => {
                    const retornoLexador = lexador.mapear([
                        'funcao teste() { retorna "Ok" }',
                        'tendo teste() como a {',
                        '    escreva(a)',
                        '}'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('Ok');
                });

                it('Trivial, com finalizar() definido, classe em Delégua', async () => {
                    let _saida: string = '';
                    interpretador.funcaoDeRetorno = (saida: any) => {
                        _saida = saida;
                    };

                    const retornoLexador = lexador.mapear([
                        'classe MinhaClasse {',
                        '    finalizar() {',
                        '        escreva("Finalizei")',
                        '    }',
                        '}',
                        'funcao teste() { retorna "Ok" }',
                        'tendo MinhaClasse() como a {',
                        '}'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saida).toBe('Finalizei');
                });
            });

            describe('Tipo de', () => {
                it('Trivial', async () => {
                    // Aqui vamos simular a resposta para duas variáveis de `leia()`.
                    const respostas = ['5', '5'];
                    interpretador.interfaceEntradaSaida = {
                        question: (mensagem: string, callback: Function) => {
                            callback(respostas.shift());
                        },
                    };

                    const saidasMensagens = [
                        'lógico',
                        'lógico',
                        'número',
                        'número',
                        'texto',
                        'número[]',
                        'vetor',
                        'vetor',
                        'função<vazio>',
                        'qualquer',
                        'número',
                        // `'2'`: um único caractere entre aspas simples (issue #1537).
                        'caractere',
                        'número',
                        'número',
                        'Teste',
                        'OutroTeste',
                        'nulo',
                        'tipo de<tipo de<texto>>',
                        'número',
                        'dicionário',
                        'número',
                        'texto',
                        'inteiro'
                    ];

                    const retornoLexador = lexador.mapear(
                        [
                            'escreva(tipo de verdadeiro)',
                            'escreva(tipo de falso)',
                            'escreva(tipo de 123)',
                            'escreva(tipo de -1)',
                            'escreva(tipo de "123")',
                            'escreva(tipo de [1,2,3])',
                            'escreva(tipo de [])',
                            "escreva(tipo de [1, '2'])",
                            'var f = funcao(algumTexto) { }',
                            'var a;',
                            'var c = 1',
                            "var d = '2'",
                            'escreva(tipo de f)',
                            'escreva(tipo de a)',
                            'escreva(tipo de c)',
                            'escreva(tipo de d)',
                            'escreva(tipo de 4 + 2)',
                            'escreva(tipo de 4 * 2 + (3 ^ 2))',
                            'classe Teste {}',
                            'escreva(tipo de Teste)',
                            'classe OutroTeste {}',
                            'escreva(tipo de OutroTeste)',
                            'escreva(tipo de nulo)',
                            'escreva(tipo de tipo de tipo de "a")',
                            'var letras = "abc"',
                            'escreva(tipo de letras.tamanho())',
                            'escreva(tipo de { "chave": verdadeiro })',
                            'var produtos = {',
                            '  "preco": 25',
                            '}',
                            'escreva(tipo de produtos[\'preco\'])',
                            'var resultadoLeia = leia("string: ")',
                            'var leiaInteiro = inteiro(leia("number: "))',
                            'escreva(tipo de resultadoLeia)',
                            'escreva(tipo de leiaInteiro)'
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toStrictEqual(saidasMensagens);
                });

                it('Tipo de número', async () => {
                    const retornoLexador = lexador.mapear(['escreva(tipo de 123)'], -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saida).toEqual('número');
                    };

                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Tipo de com agrupamento', async () => {
                    const retornoLexador = lexador.mapear(['var a = 1', 'var b = tipo de (a)', 'escreva(b)'], -1);
                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saida).toEqual('número');
                    };

                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Tipo de elementos de objeto', async () => {
                    const retornoLexador = lexador.mapear([
                        'classe Vendedor {',
                        '  recebaCliente() {}',
                        '}',
                        'var vendedor = Vendedor()',
                        'escreva(tipo de [1, 2, 3].adicionar)',
                        'escreva(tipo de {"chave": "valor"}.valores)',
                        'escreva(tipo de vendedor.recebaCliente)',
                    ], -1);

                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(3);
                    expect(_saidas[0]).toBe('método<qualquer[]>');
                    expect(_saidas[1]).toBe('método<dicionário[]>');
                    expect(_saidas[2]).toBe('método<função<vazio>>');
                });
            });

            describe('Retornos do interpretador', () => {
                it("Último retorno não pode ter uma referência ao montão", async () => {
                    const retornoLexador = lexador.mapear([
                        'funcao acheAPrincesa(castelo) {',
                        '    retorna  { "chave": 20 }',
                        '}',
                        'acheAPrincesa(1)'
                    ], -1);

                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(retornoInterpretador.resultado).toHaveLength(1);
                    const retornoFuncao = retornoInterpretador.resultado[0] as ResultadoParcialInterpretadorInterface;
                    expect(retornoFuncao.valorRetornado).toBeInstanceOf(Object);
                    expect(retornoFuncao.valorRetornado).toHaveProperty('chave');
                    expect(retornoFuncao.valorRetornado['chave']).toBe(20);
                });
            });

            describe('Casos complexos', () => {
                it('Perceptron', async () => {
                    let _saidas: string[] = [];
                    const retornoLexador = lexador.mapear([
                        'var pesoInicial1 = 0.3;',
                        'var pesoInicial2 = 0.4;',
                        'var entrada1 = 1;',
                        'var entrada2 = 1;',
                        'var erro = 1;',
                        'var resultadoEsperado;',
                        'enquanto (erro != 0) {',
                        '    se (entrada1 == 1) {',
                        '        se (entrada2 == 1) {',
                        '           resultadoEsperado = 1;',
                        '        }',
                        '    } senão {',
                        '        resultadoEsperado = 0;',
                        '    }',
                        '    var somatoria = pesoInicial1 * entrada1;',
                        '    somatoria = pesoInicial2 * entrada2 + somatoria;',
                        '    var resultado;',
                        '    se (somatoria < 1) {',
                        '        resultado = 0;',
                        '    } senão {',
                        '        se (somatoria >= 1) {',
                        '           resultado = 1;',
                        '        }',
                        '    }',
                        '    escreva("resultado: " + texto(resultado));',
                        '    erro = resultadoEsperado - resultado;',
                        '    escreva("p1: " + texto(pesoInicial1));',
                        '    escreva("p2: " + texto(pesoInicial2));',
                        '    pesoInicial1 = 0.1 * entrada1 * erro + pesoInicial1;',
                        '    pesoInicial2 = 0.1 * entrada2 * erro + pesoInicial2;',
                        '    escreva("erro: " + texto(erro));',
                        '}',
                    ], -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        _saidas.push(saida);
                    };

                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas.length).toBeGreaterThan(0);
                });

                it('Fila estática', async () => {
                    const retornoLexador = lexador.mapear([
                        `var maximoDeElementos = 4;`,
                        `var indexInicial = 0;`,
                        `var indexFinal = 0;`,
                        `var i = 0;`,
                        `var filaEstatica = [nulo, nulo, nulo, nulo];`,
                        `funcao enfileirar (valorEntrada) {`,
                        `    se (indexFinal == maximoDeElementos) {`,
                        `        escreva("Fila Cheia");`,
                        `    } senao {`,
                        `        filaEstatica[indexFinal] = valorEntrada;`,
                        `        escreva("Valor inserido com sucesso: " + texto(filaEstatica[indexFinal]));`,
                        `        indexFinal = indexFinal + 1;`,
                        `    }`,
                        `}`,
                        `função desenfileirar() {`,
                        `    se (indexInicial == indexFinal) {`,
                        `        escreva("Fila Vazia");`,
                        `    } senao {`,
                        `        para (i = 0; i <= indexFinal; i = i + 1){`,
                        `            se (i + 1 == indexFinal) {`,
                        `                indexFinal = indexFinal - 1;`,
                        `                escreva("Valor retirado com sucesso.");`,
                        `            } senao {`,
                        `                filaEstatica[i] = filaEstatica[i+1];`,
                        `            }`,
                        `        }`,
                        `    }`,
                        `}`,
                        `função mostrar_fila() {`,
                        `    se (indexInicial == indexFinal) {`,
                        `        escreva("Fila Vazia");`,
                        `    } senao {`,
                        `        para (var i = 0; i < indexFinal; i = i + 1) {`,
                        `        escreva("index " + texto(i)); `,
                        `        escreva(texto(filaEstatica[i]));`,
                        `        }`,
                        `    }`,
                        `}`,
                        `mostrar_fila();`,
                        `var valorEntrada = 2;`,
                        `enfileirar(valorEntrada);`,
                        `var valorEntrada = 8;`,
                        `enfileirar(valorEntrada);`,
                        `var valorEntrada = 23;`,
                        `enfileirar(valorEntrada);`,
                        `var valorEntrada = 7;`,
                        `enfileirar(valorEntrada);`,
                        `mostrar_fila();`,
                        `desenfileirar();`,
                        `mostrar_fila();`,
                        `var valorEntrada = 24;`,
                        `enfileirar(valorEntrada);`,
                        `mostrar_fila();`
                    ], -1);

                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas.length).toBe(29);
                });
            });

            describe('Casos envolvendo o valor "nulo"', () => {
                it('Deve avaliar agrupamento de expressão contendo valor "nulo" corretamente', async () => {
                    const retornoLexador = lexador.mapear([
                        'var x = (nulo)',
                        'escreva(x)',
                        'escreva((nulo))',
                    ], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico
                        .analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador
                        .interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas.length).toBe(2);
                    expect(_saidas[0]).toBe('nulo');
                    expect(_saidas[1]).toBe('nulo');
                });

                it('Deve exibir "nulo" corretamente ao concatenar variáveis nulas com texto', async () => {
                    const retornoLexador = lexador.mapear([
                        'var resultado = nulo',
                        'var nome = nulo',
                        'escreva("Resultado: " + resultado)',
                        'escreva("Nome: " + nome + " | Fim")',
                    ], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico
                        .analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador
                        .interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas.length).toBe(2);
                    expect(_saidas[0]).toBe('Resultado: nulo');
                    expect(_saidas[1]).toBe('Nome: nulo | Fim');
                });

                it('Deve exibir mensagem de erro em caso de acesso de propriedades', async () => {
                    const retornoLexador = lexador.mapear([
                        'var x = nulo',
                        'escreva(x.nome)',
                    ], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico
                        .analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador
                        .interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(1);
                    expect(retornoInterpretador.erros[0].erroInterno.mensagem).toBe(
                        `Não é possível acessar a propriedade 'nome' de um valor nulo.`
                    );
                });
            });

            it('Deve preservar os tipos dos dados em compreensão de listas', async () => {
                const retornoLexador = lexador.mapear([
                    'var iterador = [item para cada item em [1, "2", "a"]];',
                    'escreva(iterador)',
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico
                    .analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador
                    .interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas.length).toBe(1);
                expect(_saidas[0]).toBe('[1, "2", "a"]');
            });

            it('Deve preservar os tipos dos dados em declarações múltiplas de variáveis', async () => {
                const retornoLexador = lexador.mapear([
                    'var a, b = "texto muito legal", 42;',
                    'escreva(tipo de b)',
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico
                    .analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador
                    .interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas.length).toBe(1);
                expect(_saidas[0]).toBe("número");
            });

            it('Deve respeitar valores iniciados por operador unário quando usado "retorna"', async () => {
                const retornoLexador = lexador.mapear([
                    'funcao negativo() {',
                    '    retorna -42 ',
                    '}',
                    'escreva(negativo())'
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico
                    .analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador
                    .interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas.length).toBe(1);
                expect(_saidas[0]).toBe("-42");
            });

            it('Deve inferir corretamente o tipo dos elementos em matrizes multidimensionais', async () => {
                const retornoLexador = lexador.mapear([
                    'var matriz = [[1, 2], [3, 4]];',
                    'var elemento = matriz[0][1];',
                    'escreva(tipo de elemento);'
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico
                    .analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador
                    .interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas.length).toBe(1);
                expect(_saidas[0]).toBe("número");
            });

            describe('Parâmetros de funções', () => {
                it('Deve usar valor padrão caso não seja passado nenhum argumento', async () => {
                    const retornoLexador = lexador.mapear([
                        'função adicionarItem(item, inventario = []) {',
                        '    inventario.adicionar(item)',
                        '    retorna inventario',
                        '}',
                        'var mochila1 = adicionarItem("Espada")',
                        'escreva(mochila1)'
                    ], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico
                        .analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador
                        .interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas.length).toBe(1);
                    expect(_saidas[0]).toBe('["Espada"]');
                });
            });


            it('Deve processar corretamente o uso de operador unário negativo', async () => {
                const codigo = [
                    'var resultado = -3 ** 2',
                    'escreva(resultado)'
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('-9');
            });

            it('Deve inferir tipo lógico no retorno de função com comparação', async () => {
                const codigo = [
                    'funcao ola(nome) {',
                    '    escreva("Olá, eu me chamo ${nome}")',
                    '    retorna nome != 10',
                    '}',
                    'escreva(tipo de ola("Victor"))'
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(2);
                expect(_saidas[0]).toBe('Olá, eu me chamo Victor');
                expect(_saidas[1]).toBe('lógico');
            });
        });

        describe('Ajuda', () => {
            it('Trivial - ajuda sem parênteses (declaração)', async () => {
                const retornoLexador = lexador.mapear(['ajuda'], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(retornoInterpretador.resultado).toHaveLength(1);
                const resultado = retornoInterpretador.resultado[0] as ResultadoParcialInterpretadorInterface;
                expect(resultado.valorRetornado).toBe('Para usar a ajuda, use como uma função: ajuda(objeto).');
            });

            it('ajuda() - com parênteses sem argumentos (expressão)', async () => {
                const retornoLexador = lexador.mapear(['ajuda()'], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(retornoInterpretador.resultado).toHaveLength(1);
                const resultado = retornoInterpretador.resultado[0] as ResultadoParcialInterpretadorInterface;
                expect(resultado.valorRetornado).toContain('Te damos as boas-vindas ao utilitário de ajuda de Delégua!');
                expect(resultado.valorRetornado).toContain('Use ajuda(objeto) para obter informações');
            });

            it('ajuda(leia) - com tópico específico usando escreva', async () => {
                const retornoLexador = lexador.mapear(['escreva(ajuda(leia))'], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toContain("A instrução 'leia' permite capturar a entrada do usuário");
            });

            it('ajuda com escreva - exibe resultado', async () => {
                const retornoLexador = lexador.mapear(['escreva(ajuda())'], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toContain('Te damos as boas-vindas ao utilitário de ajuda de Delégua!');
            });

            it('ajuda com tópico desconhecido', async () => {
                const retornoLexador = lexador.mapear(['var x = 123', 'ajuda(x)'], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(retornoInterpretador.resultado).toHaveLength(1);
                const resultado = retornoInterpretador.resultado[0] as ResultadoParcialInterpretadorInterface;
                expect(resultado.valorRetornado).toContain('não há documentação disponível');
            });

            it("ajuda('classe') - documentação da palavra-chave classe", async () => {
                const retornoLexador = lexador.mapear(["ajuda('classe')"], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                const resultado = retornoInterpretador.resultado[0] as ResultadoParcialInterpretadorInterface;
                expect(resultado.valorRetornado).toContain('declara um novo tipo');
                expect(resultado.valorRetornado).toContain('Ver também');
            });

            it("ajuda('assercao') - documentação da instrução asserção", async () => {
                const retornoLexador = lexador.mapear(["ajuda('assercao')"], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                const resultado = retornoInterpretador.resultado[0] as ResultadoParcialInterpretadorInterface;
                expect(resultado.valorRetornado).toContain('valida uma condição');
                expect(resultado.valorRetornado).toContain('falhar');
            });

            it('ajuda(assercao) - documentação da instrução asserção sem aspas', async () => {
                const retornoLexador = lexador.mapear(['ajuda(assercao)'], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                const resultado = retornoInterpretador.resultado[0] as ResultadoParcialInterpretadorInterface;
                expect(resultado.valorRetornado).toContain('valida uma condição');
            });

            it('ajuda(classe) - documentação da palavra-chave classe sem aspas', async () => {
                const retornoLexador = lexador.mapear(['ajuda(classe)'], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                const resultado = retornoInterpretador.resultado[0] as ResultadoParcialInterpretadorInterface;
                expect(resultado.valorRetornado).toContain('declara um novo tipo');
            });

            it('escreva(ajuda(classe)) - documentação da palavra-chave classe sem aspas (expressão)', async () => {
                const retornoLexador = lexador.mapear(['escreva(ajuda(classe))'], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toContain('declara um novo tipo');
            });

            it("ajuda('classe abstrata') - documentação de classe abstrata", async () => {
                const retornoLexador = lexador.mapear(["ajuda('classe abstrata')"], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                const resultado = retornoInterpretador.resultado[0] as ResultadoParcialInterpretadorInterface;
                expect(resultado.valorRetornado).toContain('não pode ser instanciada');
                expect(resultado.valorRetornado).toContain('abstrato');
            });

            it('ajuda(classe abstrata) - documentação de classe abstrata sem aspas', async () => {
                const retornoLexador = lexador.mapear(['ajuda(classe abstrata)'], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                const resultado = retornoInterpretador.resultado[0] as ResultadoParcialInterpretadorInterface;
                expect(resultado.valorRetornado).toContain('não pode ser instanciada');
            });

            it("ajuda('classe estrangeira') - documentação de classe estrangeira", async () => {
                const retornoLexador = lexador.mapear(["ajuda('classe estrangeira')"], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                const resultado = retornoInterpretador.resultado[0] as ResultadoParcialInterpretadorInterface;
                expect(resultado.valorRetornado).toContain('JavaScript externa');
            });

            it('ajuda(classe estrangeira) - documentação de classe estrangeira sem aspas', async () => {
                const retornoLexador = lexador.mapear(['ajuda(classe estrangeira)'], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                const resultado = retornoInterpretador.resultado[0] as ResultadoParcialInterpretadorInterface;
                expect(resultado.valorRetornado).toContain('JavaScript externa');
            });

            it("ajuda('herda') - documentação da palavra-chave herda", async () => {
                const retornoLexador = lexador.mapear(["ajuda('herda')"], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                const resultado = retornoInterpretador.resultado[0] as ResultadoParcialInterpretadorInterface;
                expect(resultado.valorRetornado).toContain('herança');
                expect(resultado.valorRetornado).toContain('C3');
            });

            it("ajuda('mescla') - documentação da palavra-chave mescla", async () => {
                const retornoLexador = lexador.mapear(["ajuda('mescla')"], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                const resultado = retornoInterpretador.resultado[0] as ResultadoParcialInterpretadorInterface;
                expect(resultado.valorRetornado).toContain('mixin');
                expect(resultado.valorRetornado).toContain('prioridade');
            });

            it("ajuda('extensão') - documentação da declaração extensão (com acento)", async () => {
                const retornoLexador = lexador.mapear(["ajuda('extensão')"], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                const resultado = retornoInterpretador.resultado[0] as ResultadoParcialInterpretadorInterface;
                expect(resultado.valorRetornado).toContain('adiciona métodos');
            });

            it("ajuda('extensao') - documentação da declaração extensão (sem acento)", async () => {
                const retornoLexador = lexador.mapear(["ajuda('extensao')"], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                const resultado = retornoInterpretador.resultado[0] as ResultadoParcialInterpretadorInterface;
                expect(resultado.valorRetornado).toContain('adiciona métodos');
            });
        });

        describe('Cenários de falha', () => {
            describe('Acesso a variáveis e objetos', () => {
                it('Acesso a elementos de vetor', async () => {
                    const retornoLexador = lexador.mapear(['var a = [1, 2, 3];', 'escreva(a[4]);'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: string) => {
                        expect(saida).toEqual('nulo');
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros.length).toBeGreaterThan(0);
                });

                it('Acesso a elementos de dicionário', async () => {
                    const retornoLexador = lexador.mapear(["var a = {'a': 1, 'b': 2};", "escreva(a['c']);"], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: string) => {
                        expect(saida).toEqual('nulo');
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros.length).toBeGreaterThanOrEqual(0);
                });

                it('Métodos inexistentes', async () => {
                    const retornoLexador = lexador.mapear(['nescreva("Qualquer coisa")'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros.length).toBeGreaterThanOrEqual(0);
                });

                it('Fatiamento de vetor com passo zero deve falhar', async () => {
                    const retornoLexador = lexador.mapear([
                        'var vetor = [1, 2, 3]',
                        'escreva(vetor[0:2:0])'
                    ], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros.length).toBeGreaterThan(0);
                });
            });

            describe('Classes', () => {
                it('Membros da classe precisam ser declarados', async () => {
                    const codigo = [
                        'classe Quadrado {',
                        '  construtor(lado) {',
                        '    isto.lado = lado',
                        '  }',
                        '  area() {',
                        '    retorna isto.lado * isto.lado',
                        '  }',
                        '  perimetro() {',
                        '    retorna 4 * isto.lado',
                        '  }',
                        '}',
                        'var q1 = Quadrado(10)',
                    ];

                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros.length).toBeGreaterThan(0);
                });

                it('Classe com propriedade com valor zero', async () => {
                    const saidasMensagens = ['0'];
                    const retornoLexador = lexador.mapear(
                        [
                            'classe Carteira {',
                            'saldo: numero',
                            'construtor() {',
                            'isto.saldo = 0',
                            '}',
                            '}',
                            'var carteira = Carteira();',
                            'escreva(carteira.saldo);'
                        ],
                        -1
                    );

                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    interpretador.funcaoDeRetorno = (saida: any) => {
                        expect(saidasMensagens.includes(saida)).toBeTruthy();
                    };

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                });

                it('Super Classe precisa ser uma classe', async () => {
                    const codigo = [
                        'funcao A(data) { }',
                        'classe B herda A {',
                        '    construtor(data) {',
                        '        super.data(data);',
                        '    }',
                        '}',
                        'var a = B("13/12/1981");',
                    ];

                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador).toBeTruthy();
                    expect(retornoInterpretador.erros).toHaveLength(1);
                    expect(retornoInterpretador.erros[0].erroInterno.mensagem).toBe(
                        'Superclasse precisa ser uma classe.'
                    );
                });
            });

            describe('Conversões de tipos', () => {
                it('Conversão de texto para número', async () => {
                    const retornoLexador = lexador.mapear(['escreva(inteiro("fff"))'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros.length).toBeGreaterThan(0);
                    expect(retornoInterpretador.erros[0].erroInterno.mensagem).toBe(
                        "Valor não parece ser um número. Somente números ou textos com números podem ser convertidos para inteiro."
                    );
                });
            });

            describe('Mutabilidade', () => {
                it('const', async () => {
                    const retornoLexador = lexador.mapear(['const a = 1', 'a = 2'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros[0].erroInterno.mensagem).toBe(
                        "Constante 'a' não pode receber novos valores."
                    );
                });

                it('constante', async () => {
                    const retornoLexador = lexador.mapear(['constante b = "b"', 'b = 3'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros[0].erroInterno.mensagem).toBe(
                        "Constante 'b' não pode receber novos valores."
                    );
                });

                it('fixo', async () => {
                    const retornoLexador = lexador.mapear(['fixo c = 3', 'c = 1'], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros[0].erroInterno.mensagem).toBe(
                        "Constante 'c' não pode receber novos valores."
                    );
                });

                it('Parâmetro `constante` - reatribuição direta gera erro', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'funcao foo(constante x: inteiro): inteiro {',
                            'x = 10',
                            'retorna x',
                            '}',
                            'escreva(foo(5))',
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(1);
                    expect(retornoInterpretador.erros[0].erroInterno.mensagem).toBe(
                        "Constante 'x' não pode receber novos valores."
                    );
                });

                it('Parâmetro `constante` - leitura normal não gera erro', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'funcao foo(constante x: inteiro): inteiro {',
                            'retorna x + 1',
                            '}',
                            'escreva(foo(5))',
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toEqual(['6']);
                });

                it('Parâmetro `fixo` - mutação direta por índice gera erro', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'funcao foo(fixo arr): inteiro {',
                            'arr[0] = 42',
                            'retorna arr[0]',
                            '}',
                            'escreva(foo([1, 2, 3]))',
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(1);
                    expect(retornoInterpretador.erros[0].erroInterno.mensagem).toBe(
                        'Não é possível mutar um valor fixo.'
                    );
                });

                it('Parâmetro `fixo` - mutação via alias (var x = arr; x[0] = ...) gera erro', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'funcao foo(fixo arr): inteiro {',
                            'var x = arr',
                            'x[0] = 42',
                            'retorna x[0]',
                            '}',
                            'escreva(foo([1, 2, 3]))',
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(1);
                    expect(retornoInterpretador.erros[0].erroInterno.mensagem).toBe(
                        'Não é possível mutar um valor fixo.'
                    );
                });

                it('Parâmetro `fixo` - leitura normal não gera erro', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'funcao foo(fixo arr): inteiro {',
                            'retorna arr[0]',
                            '}',
                            'escreva(foo([1, 2, 3]))',
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toEqual(['1']);
                });

                it('Parâmetro sem modificador - reatribuição continua permitida', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'funcao foo(x: inteiro): inteiro {',
                            'x = 10',
                            'retorna x',
                            '}',
                            'escreva(foo(5))',
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toEqual(['10']);
                });

                it('Tupla Dupla - Atribuição por indice', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'var t = [(1, 2)]',
                            't[0] = 3'
                        ], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador).toBeTruthy();
                    expect(retornoInterpretador.erros).toHaveLength(1);
                    expect(retornoInterpretador.erros[0].erroInterno.mensagem).toBe(
                        'Não é possível modificar uma tupla. As tuplas são estruturas de dados imutáveis.'
                    );
                });
            });

            describe('todos()', () => {
                it('Chama a função nativa "todos()" passando dados que não são iteráveis', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'var listaDeNumeros = 67',
                            'escreva(todos(listaDeNumeros))'
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros.length).toBeGreaterThan(0);
                    expect(retornoInterpretador.erros[0].erroInterno.mensagem).toBe(
                        'Parâmetro inválido. O primeiro parâmetro deve ser um iterável.'
                    );
                });
            });

            describe('todosEmCondicao()', () => {
                it('Chama a função nativa "todosEmCondicao()" passando dados que não são iteráveis', async () => {
                    const retornoLexador = lexador.mapear(
                        [
                            'var listaDeNumeros = 67',
                            'funcao ehPar(valor) {',
                            '    retorna valor % 2 == 0',
                            '}',
                            'escreva(todosEmCondicao(listaDeNumeros, ehPar))'
                        ],
                        -1
                    );
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros.length).toBeGreaterThan(0);
                    expect(retornoInterpretador.erros[0].erroInterno.mensagem).toContain(
                        'Parâmetro inválido. O primeiro parâmetro deve ser um iterável.'
                    );
                });
            });

            it('Deve acusar erro ao tentar atribuir valor em chamadas de função', async () => {
                const retornoLexador = lexador.mapear([
                    'var chamadas = 0;',
                    'função obterIndice() {',
                    '    chamadas += 1',
                    '}',
                    'obterIndice() += 5'
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico
                    .analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador
                    .interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(1);
            });

            it('Deve acusar erro ao tentar usar operador de incremento em texto', async () => {
                const codigo = [
                    'var x = "texto";',
                    'x++;',
                    'escreva(x)'
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(1);
            });
        });

        describe('Verificação de tipos em atribuição', () => {
            it('Erro ao atribuir número a variável do tipo texto', async () => {
                const codigo = [
                    'var nome: texto = "Fernando"',
                    'nome = 10',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(1);
                expect(retornoInterpretador.erros[0].erroInterno.mensagem).toBe(
                    "Variável 'nome' é do tipo 'texto' e não pode receber um valor do tipo 'número'."
                );
            });

            it('Erro ao atribuir texto a variável do tipo inteiro', async () => {
                const codigo = [
                    'var idade: inteiro = 25',
                    'idade = "vinte"',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(1);
                expect(retornoInterpretador.erros[0].erroInterno.mensagem).toBe(
                    "Variável 'idade' é do tipo 'inteiro' e não pode receber um valor do tipo 'texto'."
                );
            });

            it('Erro ao atribuir texto a variável do tipo lógico', async () => {
                const codigo = [
                    'var ativo: lógico = verdadeiro',
                    'ativo = "sim"',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(1);
                expect(retornoInterpretador.erros[0].erroInterno.mensagem).toBe(
                    "Variável 'ativo' é do tipo 'lógico' e não pode receber um valor do tipo 'texto'."
                );
            });

            it('Variável do tipo logico (sem acento) aceita resultado de expressão lógica', async () => {
                const codigo = [
                    'var decisao: logico',
                    'decisao = 3 > 2',
                    'escreva(decisao)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
            });

            it('Variável com tipo qualquer aceita qualquer valor', async () => {
                const codigo = [
                    'var x: qualquer = "hello"',
                    'x = 10',
                    'escreva(x)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toBe('10');
            });

            it('Tipos numéricos são compatíveis entre si', async () => {
                const codigo = [
                    'var n: número = 10',
                    'n = 3.14',
                    'escreva(n)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
            });

            it('Variável sem tipo explícito aceita qualquer valor', async () => {
                const codigo = [
                    'var y = "hello"',
                    'y = 10',
                    'escreva(y)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toBe('10');
            });

            it('Reatribuição com mesmo tipo funciona normalmente', async () => {
                const codigo = [
                    'var z: inteiro = 5',
                    'z = 42',
                    'escreva(z)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toBe('42');
            });
        });

        describe('Conferência de tipo na atribuição (issue #1505)', () => {
            const executar = async (codigo: string[]) => {
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                expect(retornoAvaliadorSintatico.erros).toHaveLength(0);
                return await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
            };

            it('variável com tipo de classe aceita instâncias da classe, de subclasses e nulo', async () => {
                const retornoInterpretador = await executar([
                    'classe P { }',
                    'classe Q herda P { }',
                    'var p: P = P()',
                    'p = P()',
                    'p = Q()',
                    'p = nulo',
                    'escreva(p)',
                    'var q: P = nulo',
                    'q = Q()',
                    'escreva("ok")',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['nulo', 'ok']);
            });

            it('variável com tipo explícito aceita nulo em reatribuição', async () => {
                const retornoInterpretador = await executar([
                    'var t: texto = nulo',
                    't = "a"',
                    't = nulo',
                    'escreva(t)',
                    'var i: inteiro? = 1',
                    'i = nulo',
                    'escreva(i)',
                    'var v: inteiro[] = nulo',
                    'v = []',
                    'v = [2]',
                    'escreva(v)',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['nulo', 'nulo', '[2]']);
            });

            it('redeclaração substitui o tipo anterior', async () => {
                const retornoInterpretador = await executar([
                    'var m = 1',
                    'var m = "t"',
                    'escreva(m)',
                    'var n: inteiro = 1',
                    'var n: texto = "u"',
                    'escreva(n)',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['t', 'u']);
            });

            it('variável sem tipo explícito assume o tipo do novo valor, sem conversão', async () => {
                const retornoInterpretador = await executar([
                    'var c = inteiro("3")',
                    'c = 2.5',
                    'escreva(c)',
                    'var a = 1',
                    'a = 2.5',
                    'escreva(a)',
                    'a = "x"',
                    'escreva(a)',
                    'escreva(tipo de a)',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['2.5', '2.5', 'x', 'texto']);
            });

            it('real atribuído a inteiro explícito é truncado, inclusive em parâmetros', async () => {
                const retornoInterpretador = await executar([
                    'var d: inteiro = 1',
                    'd = 2.5',
                    'escreva(d)',
                    'funcao f(a: inteiro) { a = 3.7 escreva(a) }',
                    'f(1)',
                    'funcao g(v: inteiro[]) { v = [5] escreva(v) }',
                    'g([1])',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['2', '3', '[5]']);
            });

            it.each([
                [['classe P { }', 'var p: P = 1'], "Variável 'p' é do tipo 'P' e não pode receber um valor do tipo 'número'."],
                [['classe P { }', 'const p: P = "a"'], "Constante 'p' é do tipo 'P' e não pode receber um valor do tipo 'texto'."],
                [['classe P { }', 'var p: P = P()', 'p = 1'], "Variável 'p' é do tipo 'P' e não pode receber um valor do tipo 'número'."],
                [
                    ['classe P { }', 'classe Q { }', 'var p: P = P()', 'p = Q()'],
                    "Variável 'p' é do tipo 'P' e não pode receber um valor do tipo 'Q'.",
                ],
                [['classe P { }', 'classe Q { }', 'var p: P = Q()'], "Variável 'p' é do tipo 'P' e não pode receber um valor do tipo 'Q'."],
                [['classe P { }', 'var i: inteiro = 1', 'i = P()'], "Variável 'i' é do tipo 'inteiro' e não pode receber um valor do tipo 'P'."],
                [['funcao f(a: inteiro) { a = "x" }', 'f(1)'], "Variável 'a' é do tipo 'inteiro' e não pode receber um valor do tipo 'texto'."],
                [['funcao f(v: inteiro[]) { v = ["a"] }', 'f([1])'], "Elementos de 'v' devem ser do tipo 'inteiro', e não 'texto' (posição 0)."],
            ])('Erro em %j', async (codigo: string[], mensagem: string) => {
                const retornoInterpretador = await executar(codigo);
                expect(retornoInterpretador.erros).toHaveLength(1);
                expect(retornoInterpretador.erros[0].erroInterno.mensagem).toBe(mensagem);
            });
        });

        describe('Tipos escalares anuláveis (issue #1554)', () => {
            const executar = async (codigo: string[]) => {
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                return {
                    errosSintaticos: retornoAvaliadorSintatico.erros,
                    retornoInterpretador:
                        retornoAvaliadorSintatico.erros.length === 0
                            ? await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes)
                            : undefined,
                };
            };

            it('valores padrão de escalares sem inicializador e tipos anuláveis com ?', async () => {
                const { errosSintaticos, retornoInterpretador } = await executar([
                    'var c: inteiro',
                    'var r: real',
                    'var l: lógico',
                    'var lg: longo',
                    'var d: inteiro?',
                    'var b: inteiro? = nulo',
                    'var e_: inteiro = b ?: 0',
                    'b = 7',
                    'var f: inteiro = b ?: 0',
                    'var v: inteiro?[] = [1, nulo, 3]',
                    'var t: texto? = nulo',
                    'var dic: dicionario<texto, inteiro?> = {"a": 1, "b": nulo}',
                    'escreva(c, r, l, lg)',
                    'escreva(d, e_, f)',
                    'escreva(v)',
                    'escreva(t)',
                    'escreva(dic["a"], dic["b"])',
                ]);

                expect(errosSintaticos).toHaveLength(0);
                expect(retornoInterpretador?.erros).toHaveLength(0);
                expect(_saidas).toEqual([
                    '0 0 falso 0',
                    'nulo 0 7',
                    '[1, null, 3]',
                    'nulo',
                    '1 nulo',
                ]);
            });

            it('funções com parâmetros e retorno anuláveis', async () => {
                const { errosSintaticos, retornoInterpretador } = await executar([
                    'funcao buscar(x: inteiro?): inteiro? {',
                    '    se x == nulo { retorna nulo }',
                    '    retorna x + 1',
                    '}',
                    'var r1: inteiro? = buscar(nulo)',
                    'var r2: inteiro = buscar(4) ?: 0',
                    'escreva(r1, r2)',
                ]);

                expect(errosSintaticos).toHaveLength(0);
                expect(retornoInterpretador?.erros).toHaveLength(0);
                expect(_saidas).toEqual(['nulo 5']);
            });

            it.each([
                [['var a: inteiro = nulo'], "Tipo 'inteiro' não aceita 'nulo'."],
                [['const a: lógico = nulo'], "Tipo 'lógico' não aceita 'nulo'."],
                [['var b: inteiro? = nulo', 'var y: inteiro = b'], "Tipo 'inteiro?' não pode ser atribuído a 'inteiro'."],
                [['var b: inteiro? = 1', 'var y: inteiro = 0', 'y = b'], "Tipo 'inteiro?' não pode ser atribuído a 'inteiro'."],
                [['var x = 1', 'x = nulo'], "Tipo 'número' não aceita 'nulo'."],
                [['funcao f(): inteiro? { retorna nulo }', 'var y: inteiro = f()'], "Tipo 'inteiro?' não pode ser atribuído a 'inteiro'."],
                [['var b: inteiro? = nulo', 'var c: inteiro? = nulo', 'var y: inteiro = b ?: c'], "Tipo 'inteiro?' não pode ser atribuído a 'inteiro'."],
            ])('Erro sintático em %j', async (codigo: string[], mensagem: string) => {
                const { errosSintaticos } = await executar(codigo);
                expect(errosSintaticos.length).toBeGreaterThan(0);
                expect(errosSintaticos[0].message).toContain(mensagem);
            });

            it.each([
                [['funcao f(): qualquer { retorna nulo }', 'var a: inteiro = f()'], "Variável 'a' é do tipo 'inteiro' e não pode receber um valor do tipo 'nulo'."],
                [['funcao f(): qualquer { retorna nulo }', 'var a: inteiro = 1', 'a = f()'], "Variável 'a' é do tipo 'inteiro' e não pode receber um valor do tipo 'nulo'."],
                [['var b: inteiro? = "abc"'], "Variável 'b' é do tipo 'inteiro?' e não pode receber um valor do tipo 'texto'."],
                [['var v: inteiro[] = [1, nulo]'], "Elementos de 'v' devem ser do tipo 'inteiro', e não 'nulo' (posição 1)."],
            ])('Erro em tempo de execução em %j', async (codigo: string[], mensagem: string) => {
                const { errosSintaticos, retornoInterpretador } = await executar(codigo);
                expect(errosSintaticos).toHaveLength(0);
                expect(retornoInterpretador?.erros).toHaveLength(1);
                expect(retornoInterpretador?.erros[0].erroInterno.mensagem).toBe(mensagem);
            });
        });

        describe('Conferência de tipo na declaração (issue #1546)', () => {
            const executar = async (codigo: string[]) => {
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                expect(retornoAvaliadorSintatico.erros).toHaveLength(0);
                return await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
            };

            it('declaração com tipo escalar compatível, nulo ou qualquer funciona', async () => {
                const retornoInterpretador = await executar([
                    'var i: inteiro = 2.7',
                    'var r: real = 3',
                    'var l: longo = 4',
                    'var semValor: inteiro',
                    'var comNulo: inteiro? = nulo',
                    'var q: qualquer = "a"',
                    "var t: texto = 'z'",
                    'escreva(i)',
                    'escreva(r)',
                    'escreva(l)',
                    'escreva(semValor)',
                    'escreva(comNulo)',
                    'escreva(q)',
                    'escreva(t)',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['2', '3', '4', '0', 'nulo', 'a', 'z']);
            });

            it.each([
                [['var x: inteiro = "a"', 'escreva(x)'], "Variável 'x' é do tipo 'inteiro' e não pode receber um valor do tipo 'texto'."],
                [['const x: inteiro = "a"'], "Constante 'x' é do tipo 'inteiro' e não pode receber um valor do tipo 'texto'."],
                [['var x: número = "a"'], "Variável 'x' é do tipo 'número' e não pode receber um valor do tipo 'texto'."],
                [['var x: numero = falso'], "Variável 'x' é do tipo 'numero' e não pode receber um valor do tipo 'lógico'."],
                [['var x: real = "3.5"'], "Variável 'x' é do tipo 'real' e não pode receber um valor do tipo 'texto'."],
                [['var x: longo = "10"'], "Variável 'x' é do tipo 'longo' e não pode receber um valor do tipo 'texto'."],
                [['var x: lógico = 1'], "Variável 'x' é do tipo 'lógico' e não pode receber um valor do tipo 'número'."],
                [['var x: texto = 123'], "Variável 'x' é do tipo 'texto' e não pode receber um valor do tipo 'número'."],
                [['const t: texto = verdadeiro'], "Constante 't' é do tipo 'texto' e não pode receber um valor do tipo 'lógico'."],
                [['classe P { }', 'var i: inteiro = P()'], "Variável 'i' é do tipo 'inteiro' e não pode receber um valor do tipo 'P'."],
                [['var x: inteiro = [1, 2]'], "Variável 'x' é do tipo 'inteiro' e não pode receber um valor do tipo 'vetor'."],
            ])('Erro em %j', async (codigo: string[], mensagem: string) => {
                const retornoInterpretador = await executar(codigo);
                expect(retornoInterpretador.erros).toHaveLength(1);
                expect(retornoInterpretador.erros[0].erroInterno.mensagem).toBe(mensagem);
            });
        });

        describe('Tipos compostos (issue #1507)', () => {
            const executar = async (codigo: string[]) => {
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                expect(retornoAvaliadorSintatico.erros).toHaveLength(0);
                return await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
            };

            const executarComErro = async (codigo: string[], mensagem: string) => {
                const retornoInterpretador = await executar(codigo);
                expect(retornoInterpretador.erros).toHaveLength(1);
                expect(retornoInterpretador.erros[0].erroInterno.mensagem).toBe(mensagem);
            };

            it('dicionario<K, V>: declaração, acesso, atribuição por chave e nulo', async () => {
                const retornoInterpretador = await executar([
                    'var x: dicionario<texto, inteiro> = {"a": 1}',
                    'x["b"] = 2',
                    'escreva(x["a"] + x["b"])',
                    'escreva(tipo de x)',
                    'var y: dicionário<texto, real> = nulo',
                    'escreva(y)',
                    'y = {"pi": 3.14}',
                    'escreva(y["pi"])',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['3', 'dicionário', 'nulo', '3.14']);
            });

            it('vetores de vetores e dicionários aninhados (>>)', async () => {
                const retornoInterpretador = await executar([
                    'var m: inteiro[][] = [[1, 2], [3, 4]]',
                    'escreva(m[1][0])',
                    'var d: dicionario<texto, dicionario<texto, inteiro[]>> = {"a": {"b": [5, 6]}}',
                    'escreva(d["a"]["b"][1])',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['3', '6']);
            });

            it('parâmetros, retornos, propriedades de classe e tipos de função', async () => {
                const retornoInterpretador = await executar([
                    'funcao soma(v: inteiro[]): inteiro { var t = 0 para cada x em v { t = t + x } retorna t }',
                    'escreva(soma([1, 2, 3]))',
                    'funcao contar(d: dicionario<texto, inteiro>): dicionario<texto, inteiro> { retorna d }',
                    'escreva(contar({"a": 1})["a"])',
                    'classe C { m: dicionario<texto, real> }',
                    'var c = C()',
                    'c.m = {"x": 1.5}',
                    'escreva(c.m["x"])',
                    'var f: funcao<inteiro[], texto> = funcao(v: inteiro[]): texto { retorna texto(v[0]) }',
                    'escreva(f([7]))',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['6', '1', '1.5', '7']);
            });

            it('reatribuição com valor compatível', async () => {
                const retornoInterpretador = await executar([
                    'var v: inteiro[] = [1]',
                    'v = [2, 3]',
                    'v = []',
                    'v = [0]',
                    'v[0] = 4',
                    'escreva(v)',
                    'var d: dicionario<inteiro, texto> = {}',
                    'd = {1: "um"}',
                    'd[2] = "dois"',
                    'escreva(d[2])',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['[4]', 'dois']);
            });

            it.each([
                [['var v: inteiro[] = ["a"]'], "Elementos de 'v' devem ser do tipo 'inteiro', e não 'texto' (posição 0)."],
                [['var v: inteiro[] = [1]', 'v = ["a"]'], "Elementos de 'v' devem ser do tipo 'inteiro', e não 'texto' (posição 0)."],
                [['var v: inteiro[] = [1]', 'v[0] = "a"'], "Elementos de 'v' devem ser do tipo 'inteiro', e não 'texto'."],
                [['var m: inteiro[][] = [[1], [2, "b"]]'], "Elementos de 'm[1]' devem ser do tipo 'inteiro', e não 'texto' (posição 1)."],
                [['const c: texto[] = [1]'], "Elementos de 'c' devem ser do tipo 'texto', e não 'número' (posição 0)."],
                [
                    ['var d: dicionario<texto, inteiro> = {"a": "b"}'],
                    "Elementos de 'd' devem ser do tipo 'inteiro', e não 'texto' (chave \"a\").",
                ],
                [
                    ['var d: dicionario<inteiro, texto> = {"a": "b"}'],
                    "Chaves de 'd' devem ser do tipo 'inteiro', e não 'texto' (chave \"a\").",
                ],
                // Mensagens específicas em atribuições por inteiro (issue #1532).
                [['var v: inteiro[] = [1, "a"]'], "Elementos de 'v' devem ser do tipo 'inteiro', e não 'texto' (posição 1)."],
                [['var v: inteiro[] = [1]', 'v = [1, 2, verdadeiro]'], "Elementos de 'v' devem ser do tipo 'inteiro', e não 'lógico' (posição 2)."],
                [['var m: inteiro[][] = [[1], 2]'], "Elementos de 'm' devem ser do tipo 'inteiro[]', e não 'número' (posição 1)."],
                [
                    ['var d: dicionario<texto, inteiro> = {"a": 1}', 'd = {"a": 1, "b": "c"}'],
                    "Elementos de 'd' devem ser do tipo 'inteiro', e não 'texto' (chave \"b\").",
                ],
                [
                    ['var d: dicionario<texto, inteiro[]> = {"a": [1, "x"]}'],
                    "Elementos de 'd[\"a\"]' devem ser do tipo 'inteiro', e não 'texto' (posição 1).",
                ],
                [
                    ['var d: dicionario<texto, dicionario<texto, inteiro>> = {"a": {"b": "c"}}'],
                    "Elementos de 'd[\"a\"]' devem ser do tipo 'inteiro', e não 'texto' (chave \"b\").",
                ],
                [['var v: inteiro[] = 5'], "Variável 'v' é do tipo 'inteiro[]' e não pode receber um valor do tipo 'número'."],
                [
                    ['var d: dicionario<texto, inteiro> = [1]'],
                    "Variável 'd' é do tipo 'dicionario<texto, inteiro>' e não pode receber um valor do tipo 'número[]'.",
                ],
                [
                    ['var d: dicionario<texto, inteiro> = {"a": 1}', 'd["b"] = "c"'],
                    "Elementos de 'd' devem ser do tipo 'inteiro', e não 'texto'.",
                ],
                [
                    ['var d: dicionario<inteiro, texto> = {}', 'd["a"] = "b"'],
                    "Chaves de 'd' devem ser do tipo 'inteiro', e não 'texto'.",
                ],
                [
                    ['funcao f(v: inteiro[]) { }', 'f(["a"])'],
                    "Elementos de 'v' devem ser do tipo 'inteiro', e não 'texto' (posição 0).",
                ],
                [
                    ['funcao f(v: inteiro[]) { }', 'f(5)'],
                    "O argumento 'v' da função 'f' é do tipo 'inteiro[]' e não pode receber um valor do tipo 'número'.",
                ],
                [
                    ['funcao f(): texto[] { retorna [1] }', 'f()'],
                    "A função 'f' deve retornar um valor do tipo 'texto[]', mas retornou um valor do tipo 'número[]'.",
                ],
            ])('Erro em %j', async (codigo: string[], mensagem: string) => {
                await executarComErro(codigo, mensagem);
            });
        });

        describe('Resolução de nomes (issue #1508)', () => {
            const executar = async (codigo: string[]) => {
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                expect(retornoAvaliadorSintatico.erros).toHaveLength(0);
                return await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
            };

            it('tipo de parâmetro não vaza para variável externa de mesmo nome', async () => {
                const retornoInterpretador = await executar([
                    'var s = 1',
                    'funcao vaza(s: texto) { }',
                    'escreva(tipo de s)',
                    'classe C { m(t: texto) { } }',
                    'var t = 2',
                    'escreva(tipo de t)',
                    'funcao usa(s: texto) { retorna s.aparar() }',
                    'escreva(usa("  a  "))',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['número', 'número', 'a']);
            });

            it('parâmetro pode ser usado no valor padrão do parâmetro seguinte', async () => {
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(
                    lexador.mapear(['funcao f(a, b = a) { retorna b }'], -1),
                    -1
                );

                expect(retornoAvaliadorSintatico.erros).toHaveLength(0);
            });

            describe('Valor padrão que usa parâmetros anteriores (issue #1530)', () => {
                it('valor padrão recebe o argumento de um parâmetro anterior', async () => {
                    const retornoInterpretador = await executar([
                        'funcao g(a, b = a) { retorna b }',
                        'escreva(g(3))',
                        'escreva(g(3, 4))',
                        'escreva(g("x"))',
                    ]);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toEqual(['3', '4', 'x']);
                });

                it('valores padrão encadeados', async () => {
                    const retornoInterpretador = await executar([
                        'funcao f(a, b = a, c = b) { retorna [a, b, c] }',
                        'escreva(f(2))',
                        'escreva(f(2, 10))',
                    ]);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toEqual(['[2, 2, 2]', '[2, 10, 10]']);
                });

                it('valor padrão pode ser uma expressão com parâmetros anteriores', async () => {
                    const retornoInterpretador = await executar([
                        'funcao f(a, b = a * 2, c = a + b) { retorna [a, b, c] }',
                        'escreva(f(2))',
                        'escreva(f(2, 10))',
                    ]);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toEqual(['[2, 4, 6]', '[2, 10, 12]']);
                });

                it('valor padrão pode ser qualquer expressão', async () => {
                    const retornoInterpretador = await executar([
                        'funcao dobro(x) { retorna x * 2 }',
                        'funcao f(a, b = 2 + 1, c = a > 0 ? "positivo" : "não positivo", d = nulo ?: "elvis", e_ = dobro(a), g = [a, b], h = -a) {',
                        '  retorna [b, c, d, e_, g, h]',
                        '}',
                        'escreva(f(5))',
                        'escreva(f(-1))',
                    ]);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toEqual([
                        '[3, "positivo", "elvis", 10, [5, 3], -5]',
                        '[3, "não positivo", "elvis", -2, [-1, 3], 1]',
                    ]);
                });

                it('valor padrão como expressão em parâmetro com tipo', async () => {
                    const retornoInterpretador = await executar([
                        'funcao f(a: inteiro, b: inteiro = a * 2 + 1) { retorna b }',
                        'escreva(f(3))',
                        'funcao g(a: inteiro, b = a + 1: inteiro) { retorna b }',
                        'escreva(g(3))',
                    ]);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toEqual(['7', '4']);
                });

                it('atribuição não é aceita como valor padrão', async () => {
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(
                        lexador.mapear(['var x = 0', 'funcao f(a = x = 1) { retorna a }'], -1),
                        -1
                    );

                    expect(retornoAvaliadorSintatico.erros.length).toBeGreaterThan(0);
                });

                it('valor padrão é avaliado a cada chamada', async () => {
                    const retornoInterpretador = await executar([
                        'funcao g(a, b = a) { retorna b }',
                        'escreva(g(1), g(2))',
                    ]);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toEqual(['1 2']);
                });

                it('valor padrão enxerga o parâmetro anterior já convertido para seu tipo', async () => {
                    const retornoInterpretador = await executar([
                        'funcao g(a: inteiro, b = a) { retorna b }',
                        'escreva(g(2.7))',
                    ]);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toEqual(['2']);
                });

                it('valor padrão continua enxergando variáveis de fora da função', async () => {
                    const retornoInterpretador = await executar([
                        'var k = 10',
                        'funcao g(a, b = k) { retorna a + b }',
                        'escreva(g(1))',
                    ]);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toEqual(['11']);
                });

                it('valor padrão em método de classe', async () => {
                    const retornoInterpretador = await executar([
                        'classe C {',
                        '  m(a, b = a) { retorna b }',
                        '}',
                        'escreva(C().m(5))',
                    ]);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toEqual(['5']);
                });

                it('parâmetros usados no valor padrão não alteram variáveis de fora', async () => {
                    const retornoInterpretador = await executar([
                        'var a = "fora"',
                        'funcao g(a, b = a) { retorna b }',
                        'escreva(g(3))',
                        'escreva(a)',
                    ]);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toEqual(['3', 'fora']);
                });
            });

            it('função anônima recursiva', async () => {
                const retornoInterpretador = await executar([
                    'var fat = funcao(n) { se (n <= 1) { retorna 1 } retorna n * fat(n - 1) }',
                    'escreva(fat(5))',
                    'const fib = funcao(n) { se (n < 2) { retorna n } retorna fib(n - 1) + fib(n - 2) }',
                    'escreva(fib(10))',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['120', '55']);
            });

            it('funções aninhadas mutuamente recursivas', async () => {
                const retornoInterpretador = await executar([
                    'funcao fora(x) {',
                    '  funcao par(n) { se (n == 0) { retorna verdadeiro } retorna impar(n - 1) }',
                    '  funcao impar(n) { se (n == 0) { retorna falso } retorna par(n - 1) }',
                    '  retorna par(x)',
                    '}',
                    'escreva(fora(4))',
                    'escreva(fora(7))',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['verdadeiro', 'falso']);
            });

            it('declaração múltipla de constantes infere o tipo de cada uma', async () => {
                const retornoInterpretador = await executar([
                    'const c, d = "x", 3.5',
                    'escreva(tipo de c)',
                    'escreva(tipo de d)',
                    'escreva(d + 1)',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['texto', 'real', '4.5']);
            });

            it('atribuição múltipla a variáveis já declaradas', async () => {
                const retornoInterpretador = await executar([
                    'var a, b = 1, 2',
                    'a, b = 10, 20',
                    'escreva(a, b)',
                    'a, b = b, a',
                    'escreva(a, b)',
                    'var v = [1]',
                    'a, v = v, "x"',
                    'escreva(a, v)',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['10 20', '20 10', '[1] x']);
            });

            it('atribuição múltipla em escopo interno altera as variáveis externas', async () => {
                const retornoInterpretador = await executar([
                    'var x, y = 1, 2',
                    'funcao trocar() { x, y = y, x }',
                    'trocar()',
                    'escreva(x, y)',
                    'var i, j = 0, 10',
                    'enquanto (i < j) { i, j = i + 3, j - 3 }',
                    'escreva(i, j)',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['2 1', '6 4']);
            });

            it('atribuição múltipla a constante é erro', async () => {
                const retornoInterpretador = await executar([
                    'const c = 1',
                    'var d = 2',
                    'c, d = 3, 4',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(1);
                expect(retornoInterpretador.erros[0].erroInterno.mensagem).toBe(
                    "Constante 'c' não pode receber novos valores."
                );
            });

            it.each([
                [['var a, b = 1, 2', 'a, b = 1'], 'Quantidade de identificadores à esquerda do igual é diferente da quantidade de valores à direita.'],
                [['var a, b = 1, 2', 'a, b = 1, 2, 3'], 'Quantidade de identificadores à esquerda do igual é diferente da quantidade de valores à direita.'],
                [['var a, v = 1, [2]', 'a, v[0] = 1, 2'], "Esperado '=' após as variáveis da atribuição múltipla."],
                [['var a, b = 1, 2', 'a, 3 = 1, 2'], 'Atribuição múltipla aceita apenas variáveis à esquerda do igual.'],
                [['var a, b = 1, 2', 'a, b'], "Esperado '=' após as variáveis da atribuição múltipla."],
            ])('atribuição múltipla inválida: %j', async (codigo: string[], mensagem: string) => {
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(lexador.mapear(codigo, -1), -1);

                expect(retornoAvaliadorSintatico.erros.length).toBeGreaterThan(0);
                expect(retornoAvaliadorSintatico.erros[0].message).toBe(mensagem);
            });

            it('para com declaração múltipla executa todas as declarações', async () => {
                const retornoInterpretador = await executar([
                    'para (var i, j = 0, 10; i < j; i = i + 5) { escreva(i, j) }',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['0 10', '5 10']);
            });
        });

        describe('escreva e interpolação (issue #1509)', () => {
            const executar = async (codigo: string[]) => {
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                expect(retornoAvaliadorSintatico.erros).toHaveLength(0);
                return await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
            };

            it('escreva preserva os espaços do fim do texto', async () => {
                const retornoInterpretador = await executar([
                    'escreva("x  ")',
                    'escreva("[" + "x  " + "]")',
                    'escreva("a", "b  ")',
                    'escreva("  ", 1)',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['x  ', '[x  ]', 'a b  ', '   1']);
            });

            it('textos em vetores, tuplas e dicionários são escritos com aspas duplas (issue #1533)', async () => {
                const retornoInterpretador = await executar([
                    'escreva([1, "2", 3])',
                    'escreva((1, "a"))',
                    'var d = { "a": 1 }',
                    'escreva(d.itens())',
                    'escreva(d)',
                    'escreva([["x"], ("y", 2)])',
                    "escreva(['c', \"cd\"])",
                    'var v = ["a", "b"]',
                    'escreva("${v}")',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual([
                    '[1, "2", 3]',
                    '(1, "a")',
                    '[("a", 1)]',
                    '{"a": 1}',
                    '[["x"], ("y", 2)]',
                    '[\'c\', "cd"]',
                    '["a", "b"]',
                ]);
            });

            it('interpolação preserva as aspas dos valores', async () => {
                const retornoInterpretador = await executar([
                    'var s = "a\\"b"',
                    'escreva("${s}")',
                    'var d = {"a": 1}',
                    'escreva(d)',
                    'escreva("${d}")',
                    "var d2 = {\"k\": 'x\"y'}",
                    'escreva(d2)',
                    'escreva("${d2}")',
                    'var v = ["a", "b"]',
                    'escreva("${v}")',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual([
                    'a"b',
                    '{"a": 1}',
                    '{"a": 1}',
                    '{"k": "x\\"y"}',
                    '{"k": "x\\"y"}',
                    '["a", "b"]',
                ]);
            });

            it('paraTexto() da classe é usado em escreva, interpolação, concatenação e texto()', async () => {
                const retornoInterpretador = await executar([
                    'classe T { paraTexto() { retorna "TT" } }',
                    'funcao f() { retorna T() }',
                    'var o = T()',
                    'escreva("${o}")',
                    'escreva("${T()}")',
                    'escreva("${f()}")',
                    'escreva(o)',
                    'escreva(o, 1)',
                    'escreva("x" + o)',
                    'escreva(o + "x")',
                    'escreva(texto(o))',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['TT', 'TT', 'TT', 'TT', 'TT 1', 'xTT', 'TTx', 'TT']);
            });

            it('objeto de classe sem paraTexto() mantém o texto padrão', async () => {
                const retornoInterpretador = await executar([
                    'classe U { }',
                    'var u = U()',
                    'escreva(u)',
                    'escreva("${u}")',
                    'escreva("" + u)',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toBe('<[ U métodos=[] propriedades=[] ]>');
                expect(_saidas).toEqual([_saidas[0], _saidas[0], _saidas[0]]);
            });

            it('textos em tuplas são escritos entre aspas', async () => {
                const retornoInterpretador = await executar([
                    'escreva("a,b".particao(","))',
                    'escreva(("a", "b"))',
                    'escreva(("a", 1, verdadeiro))',
                    'escreva(["a", 2].paraTupla())',
                    'escreva(texto(("a", 1)))',
                    'var t = ("a", 1)',
                    'escreva([t, t])',
                    'escreva("${t}")',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual([
                    '("a", ",", "b")',
                    '("a", "b")',
                    '("a", 1, verdadeiro)',
                    '("a", 2)',
                    '("a", 1)',
                    '[("a", 1), ("a", 1)]',
                    '("a", 1)',
                ]);
            });

            it('tupla dentro de dicionário é escrita como tupla', async () => {
                const retornoInterpretador = await executar([
                    'escreva({"t": (1, 2)})',
                    'escreva({"t": ("a", 2), "n": 3})',
                    'escreva([{"t": (1, 2)}])',
                    'var d = {"t": (1, 2)}',
                    'escreva("${d}")',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual([
                    '{"t": (1, 2)}',
                    '{"t": ("a", 2), "n": 3}',
                    '[{"t": (1, 2)}]',
                    '{"t": (1, 2)}',
                ]);
            });
        });

        describe('Tuplas (issue #1510)', () => {
            const executar = async (codigo: string[]) => {
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                expect(retornoAvaliadorSintatico.erros).toHaveLength(0);
                return await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
            };

            it('elementos de qualquer tupla podem ser acessados por nome (issue #1531)', async () => {
                const retornoInterpretador = await executar([
                    'var t = (1, 2)',
                    'escreva(t.primeiro, t.segundo)',
                    'var u = tupla([1, 2, 3])',
                    'escreva(u.primeiro, u.terceiro)',
                    'var w = (1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11)',
                    'escreva(w.setimo, w.sétimo, w.decimo, w.décimo, w[10])',
                    'escreva(("a", "b").segundo.maiusculo())',
                    'var p = [(1, "x")]',
                    'escreva(p.segundo)',
                    'var lista = []',
                    'lista.adicionar((2, "y"))',
                    'escreva(lista[0].segundo)',
                    'var c = clonar(tupla([1, 2]))',
                    'escreva(c.segundo)',
                    'para cada par em { "a": 1 } {',
                    '    escreva(par.primeiro, par.segundo, par[0], par[1])',
                    '}',
                    'var dentro = ((1, 2), 3)',
                    'escreva(dentro.primeiro.segundo)',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['1 2', '1 3', '7 7 10 10 11', 'B', 'x', 'y', '2', 'a 1 a 1', '2']);
            });

            it('acesso por nome a elemento que a tupla não tem é erro (issue #1531)', async () => {
                const retornoInterpretador = await executar(['var t = (1, 2, 3)', 'escreva(t.quarto)']);

                expect(retornoInterpretador.erros).toHaveLength(1);
                expect(retornoInterpretador.erros[0].erroInterno.mensagem).toBe(
                    "A tupla possui 3 elementos e não tem o elemento 'quarto'."
                );
            });

            it('para cada sobre tupla', async () => {
                const retornoInterpretador = await executar([
                    'var t = (1, 2)',
                    'para cada k em t { escreva(k) }',
                    'para cada x em ("a", "b", "c") { escreva(x) }',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['1', '2', 'a', 'b', 'c']);
            });

            it('lista de compreensão sobre tupla', async () => {
                const retornoInterpretador = await executar([
                    'var t = (1, 2, 3)',
                    'var r = [x * 2 para cada x em t]',
                    'escreva(r)',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['[2, 4, 6]']);
            });

            it('tamanho de tupla', async () => {
                const retornoInterpretador = await executar([
                    'var t = (1, 2, 3)',
                    'escreva(t.tamanho())',
                    'escreva(tamanho(t))',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['3', '3']);
            });

            it('modificar tupla dentro de vetor dá a mensagem de imutabilidade', async () => {
                const retornoInterpretador = await executar([
                    'var a = (1, 2)',
                    'var w = [a, a]',
                    'w[0][1] = 7',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(1);
                expect(retornoInterpretador.erros[0].erroInterno.mensagem).toBe(
                    'Não é possível modificar uma tupla. As tuplas são estruturas de dados imutáveis.'
                );
            });

            it('resultado de paraTupla() se comporta como tupla literal', async () => {
                const retornoInterpretador = await executar([
                    'var t = [1, 2, 3].paraTupla()',
                    'escreva(t[0])',
                    'escreva(t.tamanho())',
                    'escreva(["a", "b"].paraTupla())',
                    'escreva(t == (1, 2, 3))',
                    'escreva(texto(t))',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['1', '3', '("a", "b")', 'verdadeiro', '(1, 2, 3)']);
            });

            it('paraTupla() resulta em tupla, de tamanho fixo até 10 elementos', async () => {
                const retornoInterpretador = await executar([
                    'escreva(tipo de [1, 2].paraTupla())',
                    'escreva(tipo de [1, 2, 3].paraTupla())',
                    'var t = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].paraTupla()',
                    'escreva(t[10])',
                    'escreva(t.tamanho())',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['tupla', 'tupla', '11', '11']);
            });

            it('tupla de tamanho fixo (sintaxe [(...)]) se comporta como tupla literal', async () => {
                const retornoInterpretador = await executar([
                    'var t = [(1, 2, 3)]',
                    'escreva(t[0])',
                    'escreva(t[-1])',
                    'escreva(t.tamanho())',
                    'escreva(tamanho(t))',
                    'para cada x em t { escreva(x) }',
                    'escreva(t == (1, 2, 3))',
                    'escreva(t)',
                    'escreva(texto(t))',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['1', '3', '3', '3', '1', '2', '3', 'verdadeiro', '(1, 2, 3)', '(1, 2, 3)']);
            });

            it('fatia e clone de tupla de tamanho fixo continuam tuplas', async () => {
                const retornoInterpretador = await executar([
                    'var t = [(1, "a", 3)]',
                    'escreva(t[1:3])',
                    'escreva(tipo de t[0:2])',
                    'escreva(clonar(t))',
                    'escreva(clonar(t) == t)',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['("a", 3)', 'tupla', '(1, "a", 3)', 'verdadeiro']);
            });

            it('tupla de tamanho fixo é imutável', async () => {
                const retornoInterpretador = await executar([
                    'var t = [1, 2].paraTupla()',
                    't[0] = 5',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(1);
                expect(retornoInterpretador.erros[0].erroInterno.mensagem).toBe(
                    'Não é possível modificar uma tupla. As tuplas são estruturas de dados imutáveis.'
                );
            });

            it('igualdade de tuplas compara os elementos', async () => {
                const retornoInterpretador = await executar([
                    'escreva((1, 2) == (1, 2))',
                    'escreva((1, 2) == (2, 1))',
                    'escreva((1, 2) == (1, 2, 3))',
                    'escreva((1, 2) != (1, 3))',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['verdadeiro', 'falso', 'falso', 'verdadeiro']);
            });
        });

        describe('Dicionários (issue #1511)', () => {
            const executar = async (codigo: string[]) => {
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                return await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
            };

            it('chave ausente resulta em nulo', async () => {
                const retornoInterpretador = await executar([
                    'var d = {"a": [1]}',
                    'escreva(d["z"] != nulo)',
                    'escreva(d["z"] == nulo)',
                    'var w = d["z"]',
                    'escreva(w == nulo)',
                    'se (d["z"]) { escreva("sim") } senao { escreva("não") }',
                    'escreva(d["toString"])',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['falso', 'verdadeiro', 'verdadeiro', 'não', 'nulo']);
            });

            it('chave ausente atribuída ou declarada se comporta igual', async () => {
                const retornoInterpretador = await executar([
                    'var d = {"a": 1}',
                    'var x = 5',
                    'x = d["z"]',
                    'escreva(x == nulo)',
                    'var q = d["z"]',
                    'escreva(q == nulo)',
                    'escreva(x, q)',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['verdadeiro', 'verdadeiro', 'nulo nulo']);
            });

            it.each([
                ['var x = 5', 'x = d["z"]', 'escreva(x + 1)'],
                ['var q = d["z"]', '', 'escreva(q + 1)'],
                ['var w = 1', '', 'w += d["z"]'],
            ])(
                'chave ausente em operação aritmética gera erro: %s; %s; %s',
                async (linha1: string, linha2: string, linha3: string) => {
                    const retornoInterpretador = await executar(
                        ['var d = {"a": 1}', linha1, linha2, linha3].filter((linha) => linha)
                    );

                    expect(retornoInterpretador.erros).toHaveLength(1);
                    expect(retornoInterpretador.erros[0].erroInterno.mensagem).toContain(
                        'Operando nulo em operação aritmética'
                    );
                }
            );

            it('tamanho de dicionário', async () => {
                const retornoInterpretador = await executar([
                    'var d = {"a": 1, "b": 2}',
                    'escreva(d.tamanho())',
                    'escreva(tamanho(d))',
                    'escreva({}.tamanho())',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['2', '2', '0']);
            });

            it('para cada sobre dicionário devolvido por função', async () => {
                const retornoInterpretador = await executar([
                    'funcao f() { retorna {"x": "um", "y": "dois"} }',
                    'para cada {k, v} em f() { escreva(k, v) }',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['x um', 'y dois']);
            });

            it('para cada sobre dicionário em propriedade de objeto', async () => {
                const retornoInterpretador = await executar([
                    'classe P {',
                    '  d: dicionário',
                    '  construtor() { isto.d = {"x": 1} }',
                    '}',
                    'var p = P()',
                    'para cada {k, v} em p.d { escreva(k, v) }',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['x 1']);
            });

            it('para cada com uma variável entrega um par indexável', async () => {
                const retornoInterpretador = await executar([
                    'var d = {"x": "um"}',
                    'para cada par em d {',
                    '  escreva(par)',
                    '  escreva(par[0], par[1])',
                    '}',
                    'escreva(d.itens())',
                    'escreva(d.itens()[0][1])',
                    'escreva(d.itens()[0].tamanho(), tipo de d.itens()[0])',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['("x", "um")', 'x um', '[("x", "um")]', 'um', '2 tupla']);
            });
        });

        describe('Classes (issue #1512)', () => {
            const executar = async (codigo: string[]) => {
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                return await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
            };

            it('valor inicial de propriedades não depende da grafia do tipo', async () => {
                const retornoInterpretador = await executar([
                    'classe P {',
                    '  a: numero',
                    '  b: número',
                    '  c: logico',
                    '  d: lógico',
                    '  f: inteiro',
                    '  r: real',
                    '  t: texto',
                    '}',
                    'var p = P()',
                    'escreva(p.a, p.b, p.c, p.d, p.f, p.r, p.t == "")',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['0 0 falso falso 0 0 verdadeiro']);
            });

            it('propriedade inteiro sem valor pode ser usada em operações e condições', async () => {
                const retornoInterpretador = await executar([
                    'classe P {',
                    '  f: inteiro',
                    '}',
                    'var p = P()',
                    'escreva(p.f == nulo)',
                    'escreva(p.f + 1)',
                    'se (p.f) { escreva("sim") } senao { escreva("não") }',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['falso', '1', 'não']);
            });

            it('propriedade de vetor ou de objeto sem valor começa nula', async () => {
                const retornoInterpretador = await executar([
                    'classe Q { }',
                    'classe P {',
                    '  v: inteiro[]',
                    '  o: Q',
                    '}',
                    'var p = P()',
                    'escreva(p.v)',
                    'escreva(p.v == nulo, p.o == nulo)',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['nulo', 'verdadeiro verdadeiro']);
            });

            it('propriedade estática sem valor começa com o valor padrão do tipo', async () => {
                const retornoInterpretador = await executar([
                    'classe Cont {',
                    '    estatico {',
                    '        total: inteiro',
                    '        nome: texto',
                    '    }',
                    '}',
                    'escreva(Cont.total + 1)',
                    'escreva(Cont.nome == "")',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['1', 'verdadeiro']);
            });

            it('método estático pode ser chamado pela instância', async () => {
                const retornoInterpretador = await executar([
                    'classe Cont {',
                    '    estatico {',
                    '        total: inteiro',
                    '        incrementa() { Cont.total = Cont.total + 1 }',
                    '    }',
                    '}',
                    'var c = Cont()',
                    'c.incrementa()',
                    'Cont.incrementa()',
                    'escreva(Cont.total, c.total)',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['2 2']);
            });

            it('falhar com objeto sem mensagem usa a representação do objeto como mensagem', async () => {
                const retornoInterpretador = await executar([
                    'classe MeuErro {',
                    '  n: inteiro',
                    '  paraTexto() { retorna "MeuErro " + texto(isto.n) }',
                    '}',
                    'var e_ = MeuErro()',
                    'e_.n = 7',
                    'falhar e_',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(1);
                expect(retornoInterpretador.erros[0].erroInterno.mensagem).toBe('MeuErro 7');
            });

            it('falhar com objeto sem mensagem nem paraTexto não tem mensagem vazia', async () => {
                const retornoInterpretador = await executar([
                    'classe OutroErro {',
                    '  n: inteiro',
                    '}',
                    'falhar OutroErro()',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(1);
                expect(retornoInterpretador.erros[0].erroInterno.mensagem).toContain('OutroErro');
            });

            it('falhar com objeto continua entregando o objeto ao pegue', async () => {
                const retornoInterpretador = await executar([
                    'classe MeuErro {',
                    '  n: inteiro',
                    '}',
                    'tente {',
                    '  var e_ = MeuErro()',
                    '  e_.n = 3',
                    '  falhar e_',
                    '} pegue (erro) {',
                    '  escreva(erro.n)',
                    '}',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['3']);
            });

            it('classe derivada pode ser declarada antes da classe base', async () => {
                const codigo = [
                    'classe C herda A {',
                    '  c() { retorna "C" }',
                    '}',
                    'classe A herda B {',
                    '  a() { retorna "A" }',
                    '}',
                    'classe B {',
                    '  b() { retorna "B" }',
                    '}',
                    'var obj = C()',
                    'escreva(obj.a() + obj.b() + obj.c())',
                ];
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(
                    lexador.mapear(codigo, -1),
                    -1
                );
                expect(retornoAvaliadorSintatico.erros).toHaveLength(0);

                const retornoInterpretador = await interpretador.interpretar(
                    retornoAvaliadorSintatico.declaracoes
                );

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['ABC']);
            });

            it('atribuir propriedade não declarada continua gerando erro', async () => {
                const retornoInterpretador = await executar([
                    'classe Pessoa {',
                    '  construtor() { isto.nome = "Ana" }',
                    '}',
                    'var p = Pessoa()',
                ]);

                expect(retornoInterpretador.erros).toHaveLength(1);
                expect(retornoInterpretador.erros[0].erroInterno.mensagem).toBe(
                    'Propriedade "nome" não foi definida na declaração da classe Pessoa.'
                );
            });
        });

        describe('Membros estáticos', () => {
            it('Propriedade estática pode ser lida e escrita pela classe diretamente', async () => {
                const codigo = [
                    'classe Caixa {',
                    '    estatico {',
                    '        cor: texto',
                    '    }',
                    '}',
                    'Caixa.cor = "vermelho"',
                    'escreva(Caixa.cor)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('vermelho');
            });

            it('Propriedade estática é compartilhada entre todas as instâncias', async () => {
                const codigo = [
                    'classe Contador {',
                    '    estatico {',
                    '        vezes: numero',
                    '    }',
                    '}',
                    'Contador.vezes = 0',
                    'Contador.vezes = Contador.vezes + 1',
                    'Contador.vezes = Contador.vezes + 1',
                    'escreva(Contador.vezes)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('2');
            });

            it('Método estático pode ser chamado pela classe sem instância', async () => {
                const codigo = [
                    'classe Matematica {',
                    '    estatico {',
                    '        quadrado(n) { retorna n * n }',
                    '    }',
                    '}',
                    'escreva(Matematica.quadrado(5))',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('25');
            });

            it('[diagnóstico] Atribuição constante dentro do construtor', async () => {
                const codigo = [
                    'classe MinhaClasse {',
                    '    estatico {',
                    '        resultado: numero',
                    '    }',
                    '    construtor() {',
                    '        MinhaClasse.resultado = 99',
                    '    }',
                    '}',
                    'MinhaClasse.resultado = 0',
                    'var x = MinhaClasse()',
                    'escreva(MinhaClasse.resultado)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('99');
            });

            it('Propriedade estática atualizada dentro do construtor reflete na classe', async () => {
                const codigo = [
                    'classe Instancias {',
                    '    estatico {',
                    '        total: numero',
                    '    }',
                    '    construtor() {',
                    '        Instancias.total = Instancias.total + 1',
                    '    }',
                    '}',
                    'Instancias.total = 0',
                    'var a = Instancias()',
                    'var b = Instancias()',
                    'escreva(Instancias.total)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('2');
            });
        });

        describe('Acessores de propriedades', () => {
            it('Obtenedor e definidor de instância funcionam com acesso por propriedade', async () => {
                const codigo = [
                    'classe Pessoa {',
                    '    _nome: texto',
                    '    nome: texto {',
                    '        definir(valor) {',
                    '            isto._nome = valor',
                    '        }',
                    '        obter() {',
                    '            retorna isto._nome',
                    '        }',
                    '    }',
                    '}',
                    'var p = Pessoa()',
                    'p.nome = "Ada"',
                    'escreva(p.nome)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('Ada');
            });

            it('Obtenedor e definidor estáticos funcionam com acesso pela classe', async () => {
                const codigo = [
                    'classe Config {',
                    '    estatico {',
                    '        _tema: texto',
                    '        tema: texto {',
                    '            definir(valor) {',
                    '                Config._tema = valor',
                    '            }',
                    '            obter() {',
                    '                retorna Config._tema',
                    '            }',
                    '        }',
                    '    }',
                    '}',
                    'Config.tema = "escuro"',
                    'escreva(Config.tema)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('escuro');
            });
        });

        describe('Classes abstratas', () => {
            it('Classe abstrata não pode ser instanciada diretamente', async () => {
                const codigo = [
                    'classe abstrata Forma {',
                    '    abstrato {',
                    '        area(): numero',
                    '    }',
                    '}',
                    'var f = Forma()',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(1);
            });

            it('Subclasse concreta implementa método abstrato e pode ser instanciada', async () => {
                const codigo = [
                    'classe abstrata Forma {',
                    '    abstrato {',
                    '        area(): numero',
                    '    }',
                    '}',
                    'classe Circulo herda Forma {',
                    '    raio: numero',
                    '    construtor(r) { isto.raio = r }',
                    '    area() { retorna 3 * isto.raio * isto.raio }',
                    '}',
                    'var c = Circulo(5)',
                    'escreva(c.area())',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('75');
            });

            it('Subclasse que não implementa método abstrato gera erro ao ser definida', async () => {
                const codigo = [
                    'classe abstrata Forma {',
                    '    abstrato {',
                    '        area(): numero',
                    '    }',
                    '}',
                    'classe Quadrado herda Forma {',
                    '}',
                    'var q = Quadrado()',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros.length).toBeGreaterThan(0);
            });

            it('Classe abstrata com bloco protegido pode ter propriedades de tipo vetor', async () => {
                const codigo = [
                    'classe abstrata Poligono {',
                    '    protegido {',
                    '        arestas: dupla[]',
                    '    }',
                    '}',
                    'classe Triangulo herda Poligono {',
                    '    construtor(a1, a2, a3) {',
                    '        isto.arestas = [a1, a2, a3]',
                    '    }',
                    '}',
                    'var tri = Triangulo((0, 0), (2, 4), (4, 4))',
                    'escreva(tri.arestas[0])',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoAvaliadorSintatico.erros).toHaveLength(0);
                expect(retornoInterpretador.erros.length).toBeGreaterThan(0);
            });

            it('Método sem corpo em classe abstrata é tratado como abstrato implícito', async () => {
                const codigo = [
                    'classe abstrata Forma {',
                    '    area(): numero',
                    '    perimetro(): numero',
                    '}',
                    'classe Quadrado herda Forma {',
                    '    lado: numero',
                    '    area() { retorne isto.lado * isto.lado }',
                    '    perimetro() { retorne 4 * isto.lado }',
                    '}',
                    'var q = Quadrado()',
                    'q.lado = 5',
                    'escreva(q.area())',
                    'escreva(q.perimetro())',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoAvaliadorSintatico.erros).toHaveLength(0);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(2);
                expect(_saidas[0]).toBe('25');
                expect(_saidas[1]).toBe('20');
            });

            it('Classe abstrata pode ter métodos concretos herdados pela subclasse', async () => {
                const codigo = [
                    'classe abstrata Animal {',
                    '    abstrato {',
                    '        falar(): texto',
                    '    }',
                    '    descricao() { retorna "Sou um animal" }',
                    '}',
                    'classe Gato herda Animal {',
                    '    falar() { retorna "miau" }',
                    '}',
                    'var g = Gato()',
                    'escreva(g.falar())',
                    'escreva(g.descricao())',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(2);
                expect(_saidas[0]).toBe('miau');
                expect(_saidas[1]).toBe('Sou um animal');
            });
        });

        describe('Classes estrangeiras', () => {
            it('Classe estrangeira não pode ser instanciada diretamente', async () => {
                const codigo = [
                    'classe estrangeira Modelo {',
                    '    salvar()',
                    '}',
                    'var m = Modelo()',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoLexador.erros).toHaveLength(0);
                expect(retornoAvaliadorSintatico.erros).toHaveLength(0);
                expect(retornoInterpretador.erros).toHaveLength(1);
            });

            it('Subclasse que não sobrescreve método estrangeiro gera erro ao ser definida', async () => {
                const codigo = [
                    'classe estrangeira Modelo {',
                    '    salvar()',
                    '}',
                    'classe Usuario herda Modelo {',
                    '    nome: texto',
                    '}',
                    'var u = Usuario()',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoLexador.erros).toHaveLength(0);
                expect(retornoAvaliadorSintatico.erros).toHaveLength(0);
                expect(retornoInterpretador.erros.length).toBeGreaterThan(0);
            });

            it('Subclasse de classe estrangeira pode ser instanciada e herda assinaturas', async () => {
                const codigo = [
                    'classe estrangeira Modelo {',
                    '    salvar()',
                    '    buscarTodos()',
                    '}',
                    'classe Usuario herda Modelo {',
                    '    nome: texto',
                    '    salvar() { retorne "salvo" }',
                    '    buscarTodos() { retorne "todos" }',
                    '}',
                    'var u = Usuario()',
                    'escreva(u.salvar())',
                    'escreva(u.buscarTodos())',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(2);
                expect(_saidas[0]).toBe('salvo');
                expect(_saidas[1]).toBe('todos');
            });
        });

        describe('Classe estática', () => {
            it('Membros de classe estática são acessíveis diretamente pela classe', async () => {
                const codigo = [
                    'classe estática Config {',
                    '    tema: texto',
                    '    versao: numero',
                    '}',
                    'Config.tema = "escuro"',
                    'Config.versao = 2',
                    'escreva(Config.tema)',
                    'escreva(Config.versao)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(2);
                expect(_saidas[0]).toBe('escuro');
                expect(_saidas[1]).toBe('2');
            });

            it('Classe estática não pode ser instanciada', async () => {
                const codigo = [
                    'classe estática Utilitario {',
                    '    ajudar() { retorna "ajudando" }',
                    '}',
                    'var u = Utilitario()',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(1);
            });
        });

        describe('Auto-propriedades', () => {
            it('Auto-propriedade com obter e definir funciona como obtenedor/definidor automático', async () => {
                const codigo = [
                    'classe Pessoa {',
                    '    nome: texto { obter; definir; }',
                    '}',
                    'var p = Pessoa()',
                    'p.nome = "Ana"',
                    'escreva(p.nome)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('Ana');
            });

            it('Auto-propriedade somente-leitura lança erro ao ser atribuída', async () => {
                const codigo = [
                    'classe Produto {',
                    '    codigo: texto { obter; }',
                    '}',
                    'var p = Produto()',
                    'p.codigo = "ABC"',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(1);
            });

            it('Obtenedor e definidor com corpo personalizado funcionam corretamente', async () => {
                const codigo = [
                    'classe Pessoa {',
                    '    _nome: texto',
                    '    nome: texto {',
                    '        obter() {',
                    '            retorna isto._nome',
                    '        }',
                    '        definir(valor) {',
                    '            isto._nome = valor',
                    '        }',
                    '    }',
                    '}',
                    'var p = Pessoa()',
                    'p.nome = "Ana"',
                    'escreva(p.nome)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('Ana');
            });
        });

        describe('Blocos de modificadores', () => {
            it('Bloco privado agrupa membros privados', async () => {
                const codigo = [
                    'classe Banco {',
                    '    privado {',
                    '        saldo: numero',
                    '    }',
                    '    construtor(s) { isto.saldo = s }',
                    '    obterSaldo() { retorna isto.saldo }',
                    '}',
                    'var b = Banco(500)',
                    'escreva(b.obterSaldo())',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('500');
            });

            it('Acesso direto a membro em bloco privado lança erro', async () => {
                const codigo = [
                    'classe Cofre {',
                    '    privado { segredo: texto }',
                    '    construtor(s) { isto.segredo = s }',
                    '}',
                    'var c = Cofre("xpto")',
                    'escreva(c.segredo)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(1);
            });

            it('Bloco estático torna membros estáticos por padrão', async () => {
                const codigo = [
                    'classe Contagem {',
                    '    estático {',
                    '        total: numero',
                    '    }',
                    '}',
                    'Contagem.total = 42',
                    'escreva(Contagem.total)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('42');
            });
        });

        describe('Modificadores de acesso', () => {
            it('Propriedade privada não pode ser acessada de fora da classe', async () => {
                const codigo = [
                    'classe ContaBancaria {',
                    '    privado {',
                    '        saldo: numero',
                    '    }',
                    '    construtor(inicial) { isto.saldo = inicial }',
                    '}',
                    'var c = ContaBancaria(1000)',
                    'escreva(c.saldo)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros.length).toBeGreaterThan(0);
            });

            it('Propriedade privada pode ser acessada por métodos da própria classe', async () => {
                const codigo = [
                    'classe ContaBancaria {',
                    '    privado {',
                    '        saldo: numero',
                    '    }',
                    '    construtor(inicial) { isto.saldo = inicial }',
                    '    depositar(valor) { isto.saldo = isto.saldo + valor }',
                    '    obterSaldo() { retorna isto.saldo }',
                    '}',
                    'var c = ContaBancaria(1000)',
                    'c.depositar(500)',
                    'escreva(c.obterSaldo())',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('1500');
            });

            it('Propriedade pública pode ser acessada de qualquer lugar', async () => {
                const codigo = [
                    'classe Ponto {',
                    '    x: numero',
                    '    y: numero',
                    '    construtor(x, y) {',
                    '        isto.x = x',
                    '        isto.y = y',
                    '    }',
                    '}',
                    'var p = Ponto(3, 4)',
                    'escreva(p.x)',
                    'escreva(p.y)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(2);
                expect(_saidas[0]).toBe('3');
                expect(_saidas[1]).toBe('4');
            });

            it('Propriedade privada não pode ser atribuída de fora da classe', async () => {
                const codigo = [
                    'classe Cofre {',
                    '    privado {',
                    '        segredo: texto',
                    '    }',
                    '    construtor() { isto.segredo = "abc" }',
                    '}',
                    'var co = Cofre()',
                    'co.segredo = "hack"',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros.length).toBeGreaterThan(0);
            });
        });

        describe('Sobrecarga de operadores', () => {
            it('Operador + sobrecarregado soma dois vetores 2D', async () => {
                const codigo = [
                    'classe Vetor2D {',
                    '    x: numero',
                    '    y: numero',
                    '    construtor(x, y) {',
                    '        isto.x = x',
                    '        isto.y = y',
                    '    }',
                    '    operador+(outro) { retorna Vetor2D(isto.x + outro.x, isto.y + outro.y) }',
                    '}',
                    'var a = Vetor2D(1, 2)',
                    'var b = Vetor2D(3, 4)',
                    'var c = a + b',
                    'escreva(c.x)',
                    'escreva(c.y)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(2);
                expect(_saidas[0]).toBe('4');
                expect(_saidas[1]).toBe('6');
            });

            it('Operador == sobrecarregado compara dois objetos por valor', async () => {
                const codigo = [
                    'classe Ponto {',
                    '    x: numero',
                    '    y: numero',
                    '    construtor(x, y) {',
                    '        isto.x = x',
                    '        isto.y = y',
                    '    }',
                    '    operador==(outro) { retorna isto.x == outro.x e isto.y == outro.y }',
                    '}',
                    'var p1 = Ponto(1, 2)',
                    'var p2 = Ponto(1, 2)',
                    'var p3 = Ponto(3, 4)',
                    'escreva(p1 == p2)',
                    'escreva(p1 == p3)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(2);
                expect(_saidas[0]).toBe('verdadeiro');
                expect(_saidas[1]).toBe('falso');
            });

            it('Operador * sobrecarregado multiplica um vetor por escalar', async () => {
                const codigo = [
                    'classe Vec {',
                    '    v: numero',
                    '    construtor(v) { isto.v = v }',
                    '    operador*(escalar) { retorna Vec(isto.v * escalar) }',
                    '}',
                    'var v = Vec(5)',
                    'var r = v * 3',
                    'escreva(r.v)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('15');
            });
        });

        describe('Interfaces', () => {
            it('Classe que implementa interface corretamente executa sem erros', async () => {
                const codigo = [
                    'interface Imprimivel {',
                    '    imprimir(): vazio',
                    '}',
                    'classe Relatorio implementa Imprimivel {',
                    '    titulo: texto',
                    '    construtor(t) { isto.titulo = t }',
                    '    imprimir() { escreva(isto.titulo) }',
                    '}',
                    'var r = Relatorio("Vendas")',
                    'r.imprimir()',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                expect(retornoAvaliadorSintatico.erros).toHaveLength(0);

                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('Vendas');
            });

            it('Classe que não implementa método da interface gera erro de parse', async () => {
                const codigo = [
                    'interface Imprimivel {',
                    '    imprimir(): vazio',
                    '}',
                    'classe Incompleta implementa Imprimivel {',
                    '    titulo: texto',
                    '}',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                expect(retornoAvaliadorSintatico.erros.length).toBeGreaterThan(0);
            });

            it('Erros de interface trazem correcaoSugerida com membros faltando e linha final da classe', async () => {
                const codigo = [
                    'interface NomeDaInterface {',       // linha 1
                    '    nomePropriedade: inteiro',      // linha 2
                    '    nomeMetodo(param: inteiro): inteiro', // linha 3
                    '}',                                 // linha 4
                    'classe NomeDaClasse implementa NomeDaInterface {', // linha 5
                    '}',                                 // linha 6
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                expect(retornoAvaliadorSintatico.erros).toHaveLength(2);

                const erros = retornoAvaliadorSintatico.erros;
                for (const erro of erros) {
                    expect(erro.correcaoSugerida).toBeDefined();
                    const correcao = erro.correcaoSugerida!;
                    expect(correcao.tipo).toBe('implementar-interface');
                    expect(correcao.nomeInterface).toBe('NomeDaInterface');
                    expect(correcao.nomeClasse).toBe('NomeDaClasse');
                    expect(correcao.membrosFaltando).toHaveLength(2);
                    expect(correcao.linhaFinalClasse).toBe(6);
                }

                const correcao = erros[0].correcaoSugerida!;
                const propriedade = correcao.membrosFaltando.find((m) => m.tipo === 'propriedade');
                const metodo = correcao.membrosFaltando.find((m) => m.tipo === 'metodo');

                expect(propriedade).toBeDefined();
                expect(propriedade!.nome).toBe('nomePropriedade');
                expect(propriedade!.tipoPropriedade).toBe('inteiro');

                expect(metodo).toBeDefined();
                expect(metodo!.nome).toBe('nomeMetodo');
                expect(metodo!.tipoRetorno).toBe('inteiro');
                expect(metodo!.parametros).toHaveLength(1);
                const parametro = metodo!.parametros![0]!;
                expect(parametro.nome).toBe('param');
                expect(parametro.tipoDado).toBe('inteiro');
            });

            it('Classe pode implementar múltiplas interfaces', async () => {
                const codigo = [
                    'interface Imprimivel {',
                    '    imprimir(): vazio',
                    '}',
                    'interface Nomeavel {',
                    '    nome(): texto',
                    '}',
                    'classe Relatorio implementa Imprimivel, Nomeavel {',
                    '    titulo: texto',
                    '    construtor(t) { isto.titulo = t }',
                    '    imprimir() { escreva(isto.titulo) }',
                    '    nome() { retorna isto.titulo }',
                    '}',
                    'var r = Relatorio("Vendas")',
                    'r.imprimir()',
                    'escreva(r.nome())',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                expect(retornoAvaliadorSintatico.erros).toHaveLength(0);

                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(2);
                expect(_saidas[0]).toBe('Vendas');
                expect(_saidas[1]).toBe('Vendas');
            });

            it('Interface pode declarar propriedades e método', async () => {
                const codigo = [
                    'interface Identificavel {',
                    '    id: numero',
                    '    identificar(): texto',
                    '}',
                    'classe Produto implementa Identificavel {',
                    '    id: numero',
                    '    nome: texto',
                    '    construtor(i, n) { ',
                    '        isto.id = i',
                    '        isto.nome = n',
                    '    }',
                    '    identificar() { retorna isto.nome }',
                    '}',
                    'var p = Produto(1, "Caneta")',
                    'escreva(p.identificar())',
                    'escreva(p.id)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                expect(retornoAvaliadorSintatico.erros).toHaveLength(0);

                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(2);
                expect(_saidas[0]).toBe('Caneta');
                expect(_saidas[1]).toBe('1');
            });

            it('Subclasse herda métodos e propriedades da superclasse sem interfaces', async () => {
                const codigo = [
                    'classe Veiculo {',
                    '    marca: texto',
                    '    construtor(m) { isto.marca = m }',
                    '    descricao() { retorna isto.marca }',
                    '}',
                    'classe Anfibio {',
                    '    modeloAsa: numero',
                    '}',
                    'classe HidroCarro herda Veiculo, Anfibio {',
                    '    portas: numero',
                    '    construtor(m, p) {',
                    '        super(m)',
                    '        isto.portas = p',
                    '        isto.modeloAsa = 1',
                    '    }',
                    '    descricao() { retorna isto.marca + " " + isto.portas + " portas, modelo de asa " + isto.modeloAsa }',
                    '}',
                    'var c = HidroCarro("Toyota", 4)',
                    'escreva(c.descricao())',
                    'escreva(c.marca)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                expect(retornoAvaliadorSintatico.erros).toHaveLength(0);

                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(2);
                expect(_saidas[0]).toBe('Toyota 4 portas, modelo de asa 1');
                expect(_saidas[1]).toBe('Toyota');
            });

            it('Variável pode ser anotada com tipo de interface', async () => {
                const codigo = [
                    'interface Identificavel {',
                    '    id: numero',
                    '    identificar(): texto',
                    '}',
                    'classe Produto implementa Identificavel {',
                    '    id: numero',
                    '    nome: texto',
                    '    construtor(i, n) { ',
                    '        isto.id = i',
                    '        isto.nome = n',
                    '    }',
                    '    identificar() { retorna isto.nome }',
                    '}',
                    'var p: Identificavel = Produto(1, "Caneta")',
                    'escreva(p.identificar())',
                    'escreva(p.id)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                expect(retornoAvaliadorSintatico.erros).toHaveLength(0);

                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(2);
                expect(_saidas[0]).toBe('Caneta');
                expect(_saidas[1]).toBe('1');
            });
        });

        describe('Herança múltipla e misturávels', () => {
            it('MRO: método do primeiro pai listado tem prioridade sobre o segundo', async () => {
                const codigo = [
                    'classe A {',
                    '    saudar() { escreva("A") }',
                    '}',
                    'classe B {',
                    '    saudar() { escreva("B") }',
                    '}',
                    'classe C herda A, B { }',
                    'var c = C()',
                    'c.saudar()',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                expect(retornoAvaliadorSintatico.erros).toHaveLength(0);

                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('A');
            });

            it('mescla: métodos do misturável ficam disponíveis na instância', async () => {
                const codigo = [
                    'classe Logavel {',
                    '    log() { escreva("log") }',
                    '}',
                    'classe Servico mescla Logavel {',
                    '    executar() { escreva("executar") }',
                    '}',
                    'var s = Servico()',
                    's.executar()',
                    's.log()',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                expect(retornoAvaliadorSintatico.erros).toHaveLength(0);

                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(2);
                expect(_saidas[0]).toBe('executar');
                expect(_saidas[1]).toBe('log');
            });

            it('mescla: método da classe tem prioridade sobre o do misturável', async () => {
                const codigo = [
                    'classe Logavel {',
                    '    log() { escreva("misturável") }',
                    '}',
                    'classe Servico mescla Logavel {',
                    '    log() { escreva("classe") }',
                    '}',
                    'var s = Servico()',
                    's.log()',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                expect(retornoAvaliadorSintatico.erros).toHaveLength(0);

                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('classe');
            });

            it('mescla: eInstanciaDe retorna falso para o misturável', async () => {
                const codigo = [
                    'classe Logavel { }',
                    'classe Servico mescla Logavel { }',
                    'var s = Servico()',
                    'escreva(s.eInstanciaDe(Logavel))',
                    'escreva(s.eInstanciaDe(Servico))',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                expect(retornoAvaliadorSintatico.erros).toHaveLength(0);

                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(2);
                expect(_saidas[0]).toBe('falso');
                expect(_saidas[1]).toBe('verdadeiro');
            });

            it('mescla: propriedades do mixin são copiadas para a instância', async () => {
                const codigo = [
                    'classe Logavel {',
                    '    nivel: texto',
                    '    prefixo: texto',
                    '}',
                    'classe Servico mescla Logavel {',
                    '    nome: texto',
                    '    construtor(n) {',
                    '        isto.nome = n',
                    '        isto.nivel = "info"',
                    '        isto.prefixo = "[SVC]"',
                    '    }',
                    '}',
                    'var s = Servico("pagamento")',
                    'escreva(s.nome)',
                    'escreva(s.nivel)',
                    'escreva(s.prefixo)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                expect(retornoAvaliadorSintatico.erros).toHaveLength(0);

                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(3);
                expect(_saidas[0]).toBe('pagamento');
                expect(_saidas[1]).toBe('info');
                expect(_saidas[2]).toBe('[SVC]');
            });
        });

        describe('Classe base Objeto', () => {
            it('tipo() retorna o nome da classe', async () => {
                const codigo = [
                    'classe Animal { }',
                    'classe Cachorro herda Animal { }',
                    'var d = Cachorro()',
                    'escreva(d.tipo())',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('Cachorro');
            });

            it('paraTexto() retorna representação legível do objeto', async () => {
                const codigo = [
                    'classe Carro { }',
                    'var c = Carro()',
                    'escreva(c.paraTexto())',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('<[ Carro métodos=[] propriedades=[] ]>');
            });

            it('eInstanciaDe() retorna verdadeiro para a própria classe', async () => {
                const codigo = [
                    'classe Carro { }',
                    'var c = Carro()',
                    'escreva(c.eInstanciaDe(Carro))',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('verdadeiro');
            });

            it('eInstanciaDe() retorna verdadeiro para superclasse', async () => {
                const codigo = [
                    'classe Animal { }',
                    'classe Cachorro herda Animal { }',
                    'var d = Cachorro()',
                    'escreva(d.eInstanciaDe(Animal))',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('verdadeiro');
            });

            it('eInstanciaDe() retorna verdadeiro para Objeto', async () => {
                const codigo = [
                    'classe Carro { }',
                    'var c = Carro()',
                    'escreva(c.eInstanciaDe(Objeto))',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('verdadeiro');
            });

            it('eInstanciaDe() retorna falso para classe não relacionada', async () => {
                const codigo = [
                    'classe Carro { }',
                    'classe Moto { }',
                    'var c = Carro()',
                    'escreva(c.eInstanciaDe(Moto))',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('falso');
            });

            it('éInstânciaDe() é equivalente a eInstanciaDe()', async () => {
                const codigo = [
                    'classe Animal { }',
                    'classe Cachorro herda Animal { }',
                    'var d = Cachorro()',
                    'escreva(d.éInstânciaDe(Cachorro))',
                    'escreva(d.éInstânciaDe(Animal))',
                    'escreva(d.éInstânciaDe(Objeto))',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(3);
                expect(_saidas[0]).toBe('verdadeiro');
                expect(_saidas[1]).toBe('verdadeiro');
                expect(_saidas[2]).toBe('verdadeiro');
            });

            it('métodos() é equivalente a metodos()', async () => {
                const codigo = [
                    'classe Carro {',
                    '    acelerar() { }',
                    '}',
                    'var c = Carro()',
                    'c.métodos()',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
            });

            it('respondeA() retorna verdadeiro para método existente', async () => {
                const codigo = [
                    'classe Carro {',
                    '    acelerar() { escreva("vrum") }',
                    '}',
                    'var c = Carro()',
                    'escreva(c.respondeA("acelerar"))',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('verdadeiro');
            });

            it('respondeA() retorna falso para método inexistente', async () => {
                const codigo = [
                    'classe Carro { }',
                    'var c = Carro()',
                    'escreva(c.respondeA("frear"))',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('falso');
            });

            it('paraTexto() pode ser sobrescrito na subclasse', async () => {
                const codigo = [
                    'classe Ponto {',
                    '    x: numero',
                    '    y: numero',
                    '    construtor(x, y) {',
                    '        isto.x = x',
                    '        isto.y = y',
                    '    }',
                    '    paraTexto() {',
                    '        retorna "(" + isto.x + ", " + isto.y + ")"',
                    '    }',
                    '}',
                    'var p = Ponto(3, 4)',
                    'escreva(p.paraTexto())',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('(3, 4)');
            });

            it('paraTexto() é chamado automaticamente em interpolação de texto', async () => {
                const codigo = [
                    'classe Ponto {',
                    '    x: numero',
                    '    y: numero',
                    '    construtor(x, y) {',
                    '        isto.x = x',
                    '        isto.y = y',
                    '    }',
                    '    paraTexto() {',
                    '        retorna "(" + isto.x + ", " + isto.y + ")"',
                    '    }',
                    '}',
                    'var p = Ponto(3, 4)',
                    'escreva(p.paraTexto())',
                    'p.x = 9',
                    'escreva("${p}")',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(2);
                expect(_saidas[0]).toBe('(3, 4)');
                expect(_saidas[1]).toBe('(9, 4)');
            });
        });

        describe('Formas acentuadas de métodos e funções nativas', () => {
            describe('Métodos de texto', () => {
                it('maiúsculo() é equivalente a maiusculo()', async () => {
                    const codigo = [
                        'var t = "olá mundo"',
                        'escreva(t.maiúsculo())',
                    ];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('OLÁ MUNDO');
                });

                it('minúsculo() é equivalente a minusculo()', async () => {
                    const codigo = [
                        'var t = "OLÁ MUNDO"',
                        'escreva(t.minúsculo())',
                    ];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('olá mundo');
                });

                it('tudoMaiúsculo() é equivalente a tudoMaiusculo()', async () => {
                    const codigo = [
                        'var t = "TUDO MAIÚSCULO"',
                        'escreva(t.tudoMaiúsculo())',
                    ];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('verdadeiro');
                });

                it('tudoMinúsculo() é equivalente a tudoMinusculo()', async () => {
                    const codigo = [
                        'var t = "tudo minúsculo"',
                        'escreva(t.tudoMinúsculo())',
                    ];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('verdadeiro');
                });

                it('apararInício() é equivalente a apararInicio()', async () => {
                    const codigo = [
                        'var t = "   olá"',
                        'escreva(t.apararInício())',
                    ];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('olá');
                });
            });

            describe('Métodos de vetor', () => {
                it('removerÚltimo() é equivalente a removerUltimo()', async () => {
                    const codigo = [
                        'var v = [1, 2, 3]',
                        'var ultimo = v.removerÚltimo()',
                        'escreva(ultimo)',
                        'escreva(v)',
                    ];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(2);
                    expect(_saidas[0]).toBe('3');
                    expect(_saidas[1]).toBe('[1, 2]');
                });

                it('adicionar() vetor a si mesmo não deve causar recursão infinita ao imprimir (issue #1411)', async () => {
                    const codigo = [
                        'var x = []',
                        'escreva(x.adicionar(x))',
                    ];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('[[...]]');
                });
            });

            describe('Funções globais', () => {
                it('aleatório() é equivalente a aleatorio()', async () => {
                    const codigo = [
                        'var n = aleatório()',
                        'escreva(n >= 0)',
                    ];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('verdadeiro');
                });

                it('aleatórioEntre() é equivalente a aleatorioEntre()', async () => {
                    const codigo = [
                        'var n = aleatórioEntre(1, 10)',
                        'escreva(n >= 1)',
                    ];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('verdadeiro');
                });

                it('encontrarÍndice() é equivalente a encontrarIndice()', async () => {
                    const codigo = [
                        'var v = [10, 20, 30]',
                        'escreva(encontrarÍndice(v, funcao(x) { retorna x == 10 }))',
                    ];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('0');
                });

                it('encontrarÚltimo() é equivalente a encontrarUltimo()', async () => {
                    const codigo = [
                        'var v = [1, 2, 3, 2]',
                        'escreva(encontrarÚltimo(v, funcao(x) { retorna x == 2 }))',
                    ];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('2');
                });

                it('encontrarÚltimoÍndice() é equivalente a encontrarUltimoIndice()', async () => {
                    const codigo = [
                        'var v = [1, 2, 3, 2]',
                        'escreva(encontrarÚltimoÍndice(v, funcao(x) { retorna x == 2 }))',
                    ];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('3');
                });

                it('incluído() é equivalente a incluido()', async () => {
                    const codigo = [
                        'var v = [1, 2, 3]',
                        'escreva(incluído(v, 2))',
                        'escreva(incluído(v, 5))',
                    ];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(2);
                    expect(_saidas[0]).toBe('verdadeiro');
                    expect(_saidas[1]).toBe('falso');
                });

                it('máximo() é equivalente a maximo()', async () => {
                    const codigo = [
                        'var v = [3, 1, 4, 1, 5, 9]',
                        'escreva(máximo(v))',
                    ];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('9');
                });

                it('mínimo() é equivalente a minimo()', async () => {
                    const codigo = [
                        'var v = [3, 1, 4, 1, 5, 9]',
                        'escreva(mínimo(v))',
                    ];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('1');
                });

                it('primeiroEmCondição() é equivalente a primeiroEmCondicao()', async () => {
                    const codigo = [
                        'var v = [4, 5, 6]',
                        'escreva(primeiroEmCondição(v, funcao(x) { retorna x > 3 }))',
                    ];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('verdadeiro');
                });

                it('todosEmCondição() é equivalente a todosEmCondicao()', async () => {
                    const codigo = [
                        'var v = [2, 4, 6]',
                        'escreva(todosEmCondição(v, funcao(x) { retorna x % 2 == 0 }))',
                    ];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('verdadeiro');
                });
            });
        });

        describe('Documentários', () => {
            it('documentário em método de classe é retornado por ajuda()', async () => {
                const codigo = [
                    'classe Carro {',
                    '    /** Freia o carro. */',
                    '    frear() { }',
                    '}',
                    'var c = Carro()',
                    'escreva(ajuda(c.frear))',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('Freia o carro.');
            });

            it('comentário comum /* */ não é documentário', async () => {
                const codigo = [
                    'classe Carro {',
                    '    /* não é documentário */',
                    '    frear() { }',
                    '}',
                    'var c = Carro()',
                    'escreva(ajuda(c.frear))',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toContain('sem documentação disponível');
            });

            it('documentário em função de topo é retornado por ajuda()', async () => {
                const codigo = [
                    '/** Soma dois números. */',
                    'funcao somar(a, b) { retorna a + b }',
                    'escreva(ajuda(somar))',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('Soma dois números.');
            });

            it('documentário em função aninhada é retornado por ajuda()', async () => {
                const codigo = [
                    'funcao externa() {',
                    '    /** Calcula o quadrado de um número. */',
                    '    funcao quadrado(n) { retorna n * n }',
                    '    escreva(ajuda(quadrado))',
                    '}',
                    'externa()',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('Calcula o quadrado de um número.');
            });

            it('ajuda(obj) exibe resumo da classe com métodos documentados', async () => {
                const codigo = [
                    'classe Veiculo {',
                    '    /** Acelera o veículo. */',
                    '    acelerar() { }',
                    '    /** Para o veículo. */',
                    '    frear() { }',
                    '}',
                    'var v = Veiculo()',
                    'escreva(ajuda(v))',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toContain('Veiculo');
                expect(_saidas[0]).toContain('acelerar()');
                expect(_saidas[0]).toContain('Acelera o veículo.');
                expect(_saidas[0]).toContain('frear()');
                expect(_saidas[0]).toContain('Para o veículo.');
            });

            it('ajuda(Classe) exibe resumo da classe com métodos documentados', async () => {
                const codigo = [
                    'classe Motor {',
                    '    /** Liga o motor. */',
                    '    ligar() { }',
                    '}',
                    'escreva(ajuda(Motor))',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toContain('Motor');
                expect(_saidas[0]).toContain('ligar()');
                expect(_saidas[0]).toContain('Liga o motor.');
            });
        });

        describe('Decorador envelope', () => {
            it('Função de decorador envolve a função decorada (nome diferente)', async () => {
                const codigo = [
                    'função de decorador cronometrar(f) {',
                    '    retorna funcao() {',
                    '        escreva("antes")',
                    '        f()',
                    '        escreva("depois")',
                    '    }',
                    '}',
                    '@cronometrar',
                    'função minhaFuncao() {',
                    '    escreva("executando")',
                    '}',
                    'minhaFuncao()',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['antes', 'executando', 'depois']);
            });

            it('Decorador envolve a função decorada', async () => {
                const codigo = [
                    'função de decorador meuDecorador(f) {',
                    '    retorna funcao() {',
                    '        escreva("antes")',
                    '        f()',
                    '        escreva("depois")',
                    '    }',
                    '}',
                    '@meuDecorador',
                    'função minhaFuncao() {',
                    '    escreva("executando")',
                    '}',
                    'minhaFuncao()',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['antes', 'executando', 'depois']);
            });

            it('Decoradores empilhados são aplicados de dentro para fora', async () => {
                const codigo = [
                    'função de decorador primeiroDecorador(f) {',
                    '    retorna funcao() {',
                    '        escreva("primeiro antes")',
                    '        f()',
                    '        escreva("primeiro depois")',
                    '    }',
                    '}',
                    'função de decorador segundoDecorador(g) {',
                    '    retorna funcao() {',
                    '        escreva("segundo antes")',
                    '        g()',
                    '        escreva("segundo depois")',
                    '    }',
                    '}',
                    '@primeiroDecorador',
                    '@segundoDecorador',
                    'função minhaFuncao() {',
                    '    escreva("executando")',
                    '}',
                    'minhaFuncao()',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual([
                    'primeiro antes',
                    'segundo antes',
                    'executando',
                    'segundo depois',
                    'primeiro depois',
                ]);
            });
            describe('String com emojis', () => {
                it('String com emojis é processada corretamente', async () => {
                    const codigo = [
                        'escreva("Olá, mundo! 👋🌍")',
                    ];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('Olá, mundo! 👋🌍');
                });
                
                it('Concatenação de texto com emojis é processada corretamente', async () => {
                    const codigo = [
                        'var saudacao = "Olá"',
                        'var emoji = "👋"',
                        'var mensagem = saudacao + " " + emoji',
                        'escreva(mensagem)'
                    ];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('Olá 👋');
                });
                it('Concatenação de emojis é processada corretamente', async () => {
                    const codigo = [
                        'var emoji1 = "👋"',
                        'var emoji2 = "🌍"',
                        'var mensagem = emoji1 + " " + emoji2',
                        'escreva(mensagem)'
                    ];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toHaveLength(1);
                    expect(_saidas[0]).toBe('👋 🌍');
                });
            });
        });

        describe('Operações bitwise', () => {
            it('AND bitwise (&) entre dois números inteiros', async () => {
                const codigo = ['escreva(5 & 3)'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toBe('1');
            });

            it('OR bitwise (|) entre dois números inteiros', async () => {
                const codigo = ['escreva(5 | 3)'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toBe('7');
            });

            it('XOR bitwise (^) entre dois números inteiros', async () => {
                const codigo = ['escreva(5 ^ 3)'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toBe('6');
            });

            it('NOT bitwise (~) em número inteiro', async () => {
                const codigo = ['escreva(~5)'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toBe('-6');
            });

            it('NOT bitwise (~) retornado por função (issue 1428)', async () => {
                const codigo = ['funcao teste(x) {', '    retorne ~x', '}', 'escreva(teste(42))'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toBe('-43');
            });

            it('Deslocamento à esquerda (<<)', async () => {
                const codigo = ['escreva(1 << 3)'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toBe('8');
            });

            it('Deslocamento à direita (>>)', async () => {
                const codigo = ['escreva(8 >> 2)'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toBe('2');
            });

            it('AND bitwise entre booleanos retorna booleano', async () => {
                const codigo = [
                    'var a = verdadeiro & verdadeiro',
                    'escreva(a)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toBe('verdadeiro');
            });

            it('OR bitwise entre booleanos retorna booleano', async () => {
                const codigo = [
                    'var a = falso | verdadeiro',
                    'escreva(a)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toBe('verdadeiro');
            });

            it('XOR entre booleanos é diferença lógica', async () => {
                const codigo = [
                    'var a = verdadeiro ^ falso',
                    'escreva(a)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toBe('verdadeiro');
            });

            it('Não deve imprimir informação de depuração ao escrever retorno de função sem "retorna" explícito (issue #1425)', async () => {
                const codigo = [
                    'funcao teste(a, b) {',
                    '    escreva(a & b)',
                    '    escreva(a | b)',
                    '    escreva(a ^ b)',
                    '}',
                    'escreva(teste(1, 2))',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(4);
                expect(_saidas[0]).toBe('0');
                expect(_saidas[1]).toBe('3');
                expect(_saidas[2]).toBe('3');
                expect(_saidas[3]).toBe('nulo');
            });
        });

        describe('Operador Elvis (?:)', () => {
            it('Retorna valor da direita quando esquerda é nulo', async () => {
                const codigo = [
                    'var x = nulo ?: "padrão"',
                    'escreva(x)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toBe('padrão');
            });

            it('Retorna valor da esquerda quando não é nulo', async () => {
                const codigo = [
                    'var x = "valor" ?: "padrão"',
                    'escreva(x)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toBe('valor');
            });

            it('Retorna valor da esquerda quando é zero (não é nulo)', async () => {
                const codigo = [
                    'var x = 0 ?: 42',
                    'escreva(x)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toBe('0');
            });
        });

        describe('Operador ternário (? :)', () => {
            it('Retorna valor do então quando condição é verdadeira', async () => {
                const codigo = [
                    'var x = verdadeiro ? 1 : 0',
                    'escreva(x)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toBe('1');
            });

            it('Retorna valor do senão quando condição é falsa', async () => {
                const codigo = [
                    'var x = falso ? 1 : 0',
                    'escreva(x)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toBe('0');
            });

            it('Ternário com expressão na condição', async () => {
                const codigo = [
                    'var a = 10',
                    'var resultado = a > 5 ? "maior" : "menor"',
                    'escreva(resultado)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toBe('maior');
            });
        });

        describe('tipo de', () => {
            it('tipo de número retorna "número"', async () => {
                const codigo = [
                    'var x = 42',
                    'escreva(tipo de x)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toContain('número');
            });

            it('tipo de texto retorna "texto"', async () => {
                const codigo = [
                    'var x = "olá"',
                    'escreva(tipo de x)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toContain('texto');
            });

            it('tipo de lógico retorna "lógico"', async () => {
                const codigo = [
                    'var x = verdadeiro',
                    'escreva(tipo de x)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toContain('lógico');
            });

            it('tipo de vetor retorna tipo de vetor', async () => {
                const codigo = [
                    'var x = [1, 2, 3]',
                    'escreva(tipo de x)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toBeDefined();
            });

            it('tipo de literal número', async () => {
                const codigo = ['escreva(tipo de 10)'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toContain('número');
            });

            it('tipo de literal número real', async () => {
                const codigo = ['escreva(tipo de 3.141592)'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toContain('real');
            });

            it('tipo de literal texto', async () => {
                const codigo = ['escreva(tipo de "teste")'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toContain('texto');
            });
        });

        describe('Multiplicação de texto', () => {
            it('Texto * número repete o texto', async () => {
                const codigo = ['escreva("ab" * 3)'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toBe('ababab');
            });

            it('Número * texto repete o texto', async () => {
                const codigo = ['escreva(2 * "ok")'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toBe('okok');
            });

            it('Erro ao multiplicar dois textos', async () => {
                const codigo = ['escreva("a" * "b")'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(1);
            });

            it('Texto * 0 retorna string vazia', async () => {
                const codigo = ['escreva("abc" * 0)'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toBe('');
            });
        });

        describe('Comparação de strings', () => {
            it('String maior que outra string (comparação lexicográfica)', async () => {
                const codigo = ['escreva("b" > "a")'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toBe('verdadeiro');
            });

            it('String menor que outra string', async () => {
                const codigo = ['escreva("a" < "b")'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toBe('verdadeiro');
            });

            it('String maior ou igual a outra string', async () => {
                const codigo = ['escreva("b" >= "b")'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toBe('verdadeiro');
            });

            it('String menor ou igual a outra string', async () => {
                const codigo = ['escreva("a" <= "a")'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toBe('verdadeiro');
            });
        });

        describe('Interpolação de strings', () => {
            it('Interpola variável numérica em texto', async () => {
                const codigo = [
                    'var nome = "mundo"',
                    'escreva("Olá, ${nome}!")',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toBe('Olá, mundo!');
            });

            it('Interpola expressão numérica em texto', async () => {
                const codigo = [
                    'var a = 5',
                    'var b = 3',
                    'escreva("Soma: ${a + b}")',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toBe('Soma: 8');
            });

            it('Interpola variável booleana em texto', async () => {
                const codigo = [
                    'var ativo = verdadeiro',
                    'escreva("Ativo: ${ativo}")',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toBe('Ativo: verdadeiro');
            });
        });

        describe('tente/pegue/finalmente', () => {
            it('Bloco tente sem erro executa normalmente', async () => {
                const codigo = [
                    'tente {',
                    '    escreva("ok")',
                    '} pegue {',
                    '    escreva("erro")',
                    '}',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('ok');
            });

            it('Bloco pegue é executado quando há erro', async () => {
                const codigo = [
                    'tente {',
                    '    falhar("erro proposital")',
                    '} pegue {',
                    '    escreva("capturado")',
                    '}',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('capturado');
            });

            it('Bloco finalmente sempre é executado (sem erro)', async () => {
                const codigo = [
                    'tente {',
                    '    escreva("tente")',
                    '} finalmente {',
                    '    escreva("finalmente")',
                    '}',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toContain('tente');
                expect(_saidas).toContain('finalmente');
            });

            it('Bloco finalmente sempre é executado (com erro)', async () => {
                const codigo = [
                    'tente {',
                    '    falhar("erro")',
                    '} pegue {',
                    '    escreva("pegue")',
                    '} finalmente {',
                    '    escreva("finalmente")',
                    '}',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toContain('pegue');
                expect(_saidas).toContain('finalmente');
            });

            describe('saídas de tente com finalmente', () => {
                it.each([
                    [
                        'retorna um literal',
                        [
                            'funcao f(): inteiro {',
                            '    tente { retorna 1 } finalmente { escreva("f") }',
                            '    retorna 2',
                            '}',
                            'escreva(f())',
                        ],
                        ['f', '1'],
                    ],
                    [
                        'retorna sem valor',
                        [
                            'funcao f() {',
                            '    tente { retorna } finalmente { escreva("f") }',
                            '    escreva("nunca")',
                            '}',
                            'f()',
                            'escreva("fim")',
                        ],
                        ['f', 'fim'],
                    ],
                    [
                        'finalmente vazio',
                        [
                            'funcao f(): inteiro {',
                            '    tente { retorna 1 } finalmente { }',
                            '    retorna 2',
                            '}',
                            'escreva(f())',
                        ],
                        ['1'],
                    ],
                    [
                        'finalmente reatribui a variável retornada',
                        [
                            'funcao f(): inteiro {',
                            '    var x: inteiro = 1',
                            '    tente { retorna x } finalmente { x = 2 }',
                            '    retorna x',
                            '}',
                            'escreva(f())',
                        ],
                        ['1'],
                    ],
                    [
                        'vetores e dicionários',
                        [
                            'funcao f(): qualquer {',
                            '    var v = ["x"]',
                            '    tente { retorna v } finalmente { v = ["y"] }',
                            '}',
                            'funcao g() {',
                            '    tente { retorna [1, 2] } finalmente { var w = [3, 4] }',
                            '}',
                            'funcao h() {',
                            '    tente {',
                            '        var d = {"a": [5]}',
                            '        retorna d',
                            '    } finalmente { var z = {"a": [6]} }',
                            '}',
                            'var a = f()',
                            'var b = g()',
                            'var c = h()',
                            'escreva(a[0])',
                            'escreva(b[1])',
                            'escreva(c["a"][0])',
                        ],
                        ['x', '2', '5'],
                    ],
                    [
                        'objetos e propriedades',
                        [
                            'classe Caixa {',
                            '    nome: texto',
                            '    construtor(nome: texto) { isto.nome = nome }',
                            '    trocar(): texto {',
                            '        tente { retorna isto.nome } finalmente { isto.nome = "novo" }',
                            '    }',
                            '}',
                            'funcao criar(): Caixa {',
                            '    tente { retorna Caixa("c") } finalmente { var d = Caixa("d") }',
                            '}',
                            'var c = criar()',
                            'escreva(c.trocar())',
                            'escreva(c.nome)',
                        ],
                        ['c', 'novo'],
                    ],
                    [
                        'tentes aninhados',
                        [
                            'funcao f(): inteiro {',
                            '    tente {',
                            '        tente { retorna 1 } finalmente { escreva("a") }',
                            '    } finalmente { escreva("b") }',
                            '    retorna 2',
                            '}',
                            'escreva(f())',
                        ],
                        ['a', 'b', '1'],
                    ],
                    [
                        'retorna no pegue',
                        [
                            'funcao f(): texto {',
                            '    tente { falhar "e1" } pegue (erro) { retorna erro.mensagem } finalmente { escreva("f") }',
                            '    retorna "fim"',
                            '}',
                            'escreva(f())',
                        ],
                        ['f', 'e1'],
                    ],
                    [
                        'retorna no senão',
                        [
                            'funcao f(): texto {',
                            '    tente { escreva("t") } pegue { retorna "p" } senão { retorna "s" } finalmente { escreva("f") }',
                            '    retorna "fim"',
                            '}',
                            'escreva(f())',
                        ],
                        ['t', 'f', 's'],
                    ],
                    [
                        'retorna no tente não executa o senão',
                        [
                            'funcao f(): texto {',
                            '    tente { retorna "t" } pegue { retorna "p" } senão { escreva("nunca") }',
                            '    retorna "fim"',
                            '}',
                            'escreva(f())',
                        ],
                        ['t'],
                    ],
                    [
                        'sustar e continua',
                        [
                            'para (var i = 0; i < 4; i = i + 1) {',
                            '    tente {',
                            '        se (i == 1) { continua }',
                            '        se (i == 2) { sustar }',
                            '        escreva(i)',
                            '    } finalmente { escreva("f" + texto(i)) }',
                            '    escreva("depois")',
                            '}',
                            'escreva("fim")',
                        ],
                        ['0', 'f0', 'depois', 'f1', 'f2', 'fim'],
                    ],
                    [
                        'retorna no finalmente substitui o do tente',
                        [
                            'funcao f(): texto {',
                            '    tente { retorna "a" } finalmente { retorna "b" }',
                            '}',
                            'escreva(f())',
                        ],
                        ['b'],
                    ],
                    [
                        'retorna no finalmente substitui a exceção',
                        [
                            'funcao f(): texto {',
                            '    tente { falhar "perdida" } finalmente { retorna "b" }',
                            '}',
                            'escreva(f())',
                        ],
                        ['b'],
                    ],
                    [
                        'exceção no pegue executa o finalmente e propaga',
                        [
                            'tente {',
                            '    tente { falhar "1" } pegue { falhar "2" } finalmente { escreva("f") }',
                            '} pegue (erro) { escreva(erro.mensagem) }',
                        ],
                        ['f', '2'],
                    ],
                    [
                        'exceção no finalmente substitui o retorna',
                        [
                            'funcao f() {',
                            '    tente { retorna 1 } finalmente { falhar "x" }',
                            '}',
                            'tente { escreva(f()) } pegue (erro) { escreva(erro.mensagem) }',
                        ],
                        ['x'],
                    ],
                ])('%s', async (_descricao: string, codigo: string[], saidas: string[]) => {
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    expect(retornoAvaliadorSintatico.erros).toHaveLength(0);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas.map(String)).toEqual(saidas);
                });
            });

            it('pegue com parâmetro de erro recebe o objeto Excecao', async () => {
                const codigo = ['tente { falhar("meu erro") } pegue (erro) { escreva(erro.mensagem) }'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toContain('meu erro');
            });

            it('Excecao está disponível como classe global', async () => {
                const codigo = [
                    'tente {',
                    '    falhar("erro qualquer")',
                    '} pegue (ex: Excecao) {',
                    '    escreva(ex.mensagem)',
                    '}',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toContain('erro qualquer');
            });

            it('múltiplos pegue por tipo executam apenas o bloco correto', async () => {
                const codigo = [
                    'classe ErroA herda Excecao {',
                    '    construtor(mensagem) { super(mensagem) }',
                    '}',
                    'classe ErroB herda Excecao {',
                    '    construtor(mensagem) { super(mensagem) }',
                    '}',
                    'tente {',
                    '    falhar ErroA("sou A")',
                    '} pegue (ex: ErroB) {',
                    '    escreva("B")',
                    '} pegue (ex: ErroA) {',
                    '    escreva(ex.mensagem)',
                    '} pegue {',
                    '    escreva("genérico")',
                    '}',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toContain('sou A');
            });

            it('pegue genérico captura qualquer tipo de exceção', async () => {
                const codigo = [
                    'classe MeuErro herda Excecao {',
                    '    construtor(mensagem) { super(mensagem) }',
                    '}',
                    'tente {',
                    '    falhar MeuErro("falhou")',
                    '} pegue {',
                    '    escreva("capturado")',
                    '}',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toContain('capturado');
            });

            it('pegue tipado não executado relança o erro se nenhum bloco corresponde', async () => {
                const codigo = [
                    'classe ErroA herda Excecao {',
                    '    construtor(mensagem) { super(mensagem) }',
                    '}',
                    'classe ErroB herda Excecao {',
                    '    construtor(mensagem) { super(mensagem) }',
                    '}',
                    'tente {',
                    '    tente {',
                    '        falhar ErroA("sou A")',
                    '    } pegue (ex: ErroB) {',
                    '        escreva("não deveria chegar aqui")',
                    '    }',
                    '} pegue (ex) {',
                    '    escreva(ex.mensagem)',
                    '}',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toContain('sou A');
            });

            it('falhar com string é automaticamente embrulhado em Excecao', async () => {
                const codigo = [
                    'tente {',
                    '    falhar("texto simples")',
                    '} pegue (ex: Excecao) {',
                    '    escreva(ex.mensagem)',
                    '}',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toContain('texto simples');
            });
        });

        describe('sustar em laços', () => {
            it('sustar termina laço enquanto', async () => {
                const codigo = [
                    'var i = 0',
                    'enquanto (verdadeiro) {',
                    '    se (i >= 3) { sustar }',
                    '    i++',
                    '}',
                    'escreva(i)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('3');
            });

            it('sustar termina laço para', async () => {
                const codigo = [
                    'var soma = 0',
                    'para (var i = 0; i < 10; i++) {',
                    '    se (i == 5) { sustar }',
                    '    soma = soma + i',
                    '}',
                    'escreva(soma)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('10');
            });

            it('sustar termina laço para cada', async () => {
                const codigo = [
                    'var resultado = 0',
                    'para cada item em [1, 2, 3, 4, 5] {',
                    '    se (item == 3) { sustar }',
                    '    resultado = resultado + item',
                    '}',
                    'escreva(resultado)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('3');
            });
        });

        describe('continua em laços', () => {
            it('continua pula para próxima iteração do enquanto', async () => {
                const codigo = [
                    'var soma = 0',
                    'var i = 0',
                    'enquanto (i < 5) {',
                    '    i++',
                    '    se (i == 3) { continua }',
                    '    soma = soma + i',
                    '}',
                    'escreva(soma)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toBe('12');
            });

            it('continua pula para próxima iteração do para', async () => {
                const codigo = [
                    'var soma = 0',
                    'para (var i = 1; i <= 5; i++) {',
                    '    se (i == 3) { continua }',
                    '    soma = soma + i',
                    '}',
                    'escreva(soma)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('12');
            });

            it('continua pula para próxima iteração do para cada', async () => {
                const codigo = [
                    'var pares = []',
                    'para cada n em [1, 2, 3, 4, 5] {',
                    '    se (n % 2 != 0) { continua }',
                    '    pares.adicionar(n)',
                    '}',
                    'escreva(pares)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('[2, 4]');
            });
        });

        describe('Laço faca..enquanto (do-while)', () => {
            it('Executa pelo menos uma vez mesmo com condição falsa', async () => {
                const codigo = [
                    'var contador = 0',
                    'faca {',
                    '    contador++',
                    '} enquanto (falso)',
                    'escreva(contador)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('1');
            });

            it('Executa múltiplas vezes', async () => {
                const codigo = [
                    'var contador = 0',
                    'faca {',
                    '    contador++',
                    '} enquanto (contador < 3)',
                    'escreva(contador)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('3');
            });

            it('sustar funciona dentro de faca..enquanto', async () => {
                const codigo = [
                    'var contador = 0',
                    'faca {',
                    '    contador++',
                    '    se (contador == 2) { sustar }',
                    '} enquanto (contador < 10)',
                    'escreva(contador)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('2');
            });
        });

        describe('Classes e herança', () => {
            it('Classe simples com construtor e método', async () => {
                const codigo = [
                    'classe Animal {',
                    '    nome: texto',
                    '    construtor(nome) {',
                    '        isto.nome = nome',
                    '    }',
                    '    falar() {',
                    '        escreva("Animal: " + isto.nome)',
                    '    }',
                    '}',
                    'var a = Animal("Leão")',
                    'a.falar()',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('Animal: Leão');
            });

            it('Herança simples com super', async () => {
                const codigo = [
                    'classe Veiculo {',
                    '    tipoVeiculo: texto',
                    '    construtor(tipoVeiculo) {',
                    '        isto.tipoVeiculo = tipoVeiculo',
                    '    }',
                    '    descricao() {',
                    '        retorna "Tipo: " + isto.tipoVeiculo',
                    '    }',
                    '}',
                    'classe Carro herda Veiculo {',
                    '    modelo: texto',
                    '    construtor(modelo) {',
                    '        super();',
                    '        isto.modelo = modelo',
                    '        super.construtor(modelo)',
                    '    }',
                    '    descricao() {',
                    '        retorna "Modelo: " + isto.modelo',
                    '    }',
                    '}',
                    'var c = Carro("Fusca")',
                    'escreva(c.descricao())',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('Modelo: Fusca');
            });

            it('Acesso a propriedades de instância via isto', async () => {
                const codigo = [
                    'classe Ponto {',
                    '    x: número',
                    '    y: número',
                    '    construtor(x, y) {',
                    '        isto.x = x',
                    '        isto.y = y',
                    '    }',
                    '}',
                    'var p = Ponto(3, 4)',
                    'escreva(p.x)',
                    'escreva(p.y)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(2);
                expect(_saidas[0]).toBe('3');
                expect(_saidas[1]).toBe('4');
            });

            it('Método retorna valor da classe', async () => {
                const codigo = [
                    'classe Calculadora {',
                    '    somar(a, b) {',
                    '        retorna a + b',
                    '    }',
                    '}',
                    'var calc = Calculadora()',
                    'escreva(calc.somar(5, 3))',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('8');
            });

            it('tendo como executa e fecha recurso', async () => {
                const codigo = [
                    'classe Recurso {',
                    '    nome: texto',
                    '    construtor(nome) {',
                    '        isto.nome = nome',
                    '        escreva("abrindo " + isto.nome)',
                    '    }',
                    '    finalizar() {',
                    '        escreva("fechando " + isto.nome)',
                    '    }',
                    '}',
                    'tendo Recurso("arquivo") como r {',
                    '    escreva("usando " + r.nome)',
                    '}',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(3);
                expect(_saidas[0]).toBe('abrindo arquivo');
                expect(_saidas[1]).toBe('usando arquivo');
                expect(_saidas[2]).toBe('fechando arquivo');
            });
        });

        describe('Funções anônimas e retorno de funções', () => {
            it('Função que retorna função', async () => {
                const codigo = [
                    'função criarSomador(n) {',
                    '    retorna funcao(x) {',
                    '        retorna x + n',
                    '    }',
                    '}',
                    'var soma5 = criarSomador(5)',
                    'escreva(soma5(3))',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('8');
            });

            it('Função anônima imediata (IIFE)', async () => {
                const codigo = [
                    'var resultado = (funcao(a, b) {',
                    '    retorna a * b',
                    '})(4, 5)',
                    'escreva(resultado)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('20');
            });

            it('Função com valor padrão de parâmetro', async () => {
                const codigo = [
                    'função saudar(nome = "mundo") {',
                    '    escreva("Olá, " + nome + "!")',
                    '}',
                    'saudar()',
                    'saudar("Delegua")',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(2);
                expect(_saidas[0]).toBe('Olá, mundo!');
                expect(_saidas[1]).toBe('Olá, Delegua!');
            });
        });

        describe('Para cada com diferentes iteráveis', () => {
            it('Para cada em texto itera sobre caracteres', async () => {
                const codigo = [
                    'var chars = []',
                    'para cada c em "abc" {',
                    '    chars.adicionar(c)',
                    '}',
                    'escreva(chars)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe("['a', 'b', 'c']");
            });

            it('Para cada em dicionário itera sobre pares chave-valor', async () => {
                const codigo = [
                    'var d = {"a": 1, "b": 2}',
                    'var chaves = []',
                    'para cada {chave, valor} em d {',
                    '    chaves.adicionar(chave)',
                    '}',
                    'escreva(chaves)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('["a", "b"]');
            });
        });

        describe('Escolha (switch)', () => {
            it('Executa o caso correspondente', async () => {
                const codigo = [
                    'var x = 2',
                    'escolha (x) {',
                    '    caso 1: { escreva("um") }',
                    '    caso 2: { escreva("dois") }',
                    '    caso 3: { escreva("três") }',
                    '}',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('dois');
            });

            it('Executa caso padrão quando nenhum caso corresponde', async () => {
                const codigo = [
                    'var x = 99',
                    'escolha (x) {',
                    '    caso 1: { escreva("um") }',
                    '    caso 2: { escreva("dois") }',
                    '    caso padrão: { escreva("padrão") }',
                    '}',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('padrão');
            });

            it('Nenhum caso corresponde e não há padrão', async () => {
                const codigo = [
                    'var x = 99',
                    'escolha (x) {',
                    '    caso 1: { escreva("um") }',
                    '    caso 2: { escreva("dois") }',
                    '}',
                    'escreva("fim")',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('fim');
            });

            describe('Issue #1504', () => {
                const executar = async (codigo: string[]) => {
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    expect(retornoAvaliadorSintatico.erros).toHaveLength(0);
                    return await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                };

                it('caso com variável ou constante casa pelo valor', async () => {
                    const retornoInterpretador = await executar([
                        'var alvo = 2',
                        'const outro = 3',
                        'escolha (3 - 1) {',
                        '  caso alvo:',
                        '    escreva("casou")',
                        '  padrao:',
                        '    escreva("padrao")',
                        '}',
                        'escolha (3) {',
                        '  caso alvo:',
                        '    escreva("alvo")',
                        '  caso outro:',
                        '    escreva("outro")',
                        '}',
                    ]);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toEqual(['casou', 'outro']);
                });

                it('var no padrao e no caso', async () => {
                    const retornoInterpretador = await executar([
                        'escolha (1) {',
                        '  caso 2:',
                        '    escreva("a")',
                        '  padrao:',
                        '    var x = 3',
                        '    escreva(x)',
                        '}',
                        'escolha (2) {',
                        '  caso 2:',
                        '    var y = 4',
                        '    escreva(y)',
                        '}',
                    ]);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toEqual(['3', '4']);
                });
            });
        });

        describe('Acesso a índice negativo em vetor', () => {
            it('Índice -1 acessa o último elemento', async () => {
                const codigo = [
                    'var v = [10, 20, 30]',
                    'escreva(v[-1])',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('30');
            });

            it('Índice -2 acessa o penúltimo elemento', async () => {
                const codigo = [
                    'var v = [10, 20, 30]',
                    'escreva(v[-2])',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('20');
            });

            it('Erro ao acessar índice fora do intervalo', async () => {
                const codigo = [
                    'var v = [1, 2, 3]',
                    'escreva(v[10])',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(1);
            });
        });

        describe('Acesso a índice em texto', () => {
            it('Acessa caractere por índice', async () => {
                const codigo = [
                    'var t = "delegua"',
                    'escreva(t[0])',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('d');
            });

            it('Índice negativo em texto acessa do final', async () => {
                const codigo = [
                    'var t = "abc"',
                    'escreva(t[-1])',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('c');
            });
        });

        describe('Operadores in/contém (lógica)', () => {
            it('"em" verifica se elemento está no vetor', async () => {
                const codigo = [
                    'var lista = [1, 2, 3]',
                    'escreva(2 em lista)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('verdadeiro');
            });

            it('"em" retorna falso quando elemento não está no vetor', async () => {
                const codigo = [
                    'var lista = [1, 2, 3]',
                    'escreva(5 em lista)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('falso');
            });

            it('"contém" verifica se vetor contém elemento', async () => {
                const codigo = [
                    'var lista = [1, 2, 3]',
                    'escreva(lista contém 2)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('verdadeiro');
            });

            it('"em" verifica se substring está no texto', async () => {
                const codigo = ['escreva("ola" em "olá mundo")'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
            });
        });

        describe('E/OU como bitwise com números', () => {
            it('E lógico entre dois números age como bitwise AND', async () => {
                const codigo = ['escreva(6 e 3)'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('2');
            });

            it('OU lógico entre dois números age como bitwise OR', async () => {
                const codigo = ['escreva(6 ou 3)'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('7');
            });
        });

        describe('Lógica de curtocircuito (e/ou)', () => {
            it('E retorna primeiro valor falso', async () => {
                const codigo = ['escreva(falso e verdadeiro)'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('falso');
            });

            it('OU retorna primeiro valor verdadeiro', async () => {
                const codigo = ['escreva(verdadeiro ou falso)'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('verdadeiro');
            });
        });

        describe('Operadores de incremento/decremento pré e pós-fixo', () => {
            it('Pré-incremento (++x) retorna valor incrementado', async () => {
                const codigo = [
                    'var x = 5',
                    'escreva(++x)',
                    'escreva(x)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(2);
                expect(_saidas[0]).toBe('6');
                expect(_saidas[1]).toBe('6');
            });

            it('Pós-incremento (x++) retorna valor original', async () => {
                const codigo = [
                    'var x = 5',
                    'escreva(x++)',
                    'escreva(x)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(2);
                expect(_saidas[0]).toBe('5');
                expect(_saidas[1]).toBe('6');
            });

            it('Pré-decremento (--x) retorna valor decrementado', async () => {
                const codigo = [
                    'var x = 5',
                    'escreva(--x)',
                    'escreva(x)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(2);
                expect(_saidas[0]).toBe('4');
                expect(_saidas[1]).toBe('4');
            });

            it('Pós-decremento (x--) retorna valor original', async () => {
                const codigo = [
                    'var x = 5',
                    'escreva(x--)',
                    'escreva(x)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(2);
                expect(_saidas[0]).toBe('5');
                expect(_saidas[1]).toBe('4');
            });

            it('Erro: incremento em string', async () => {
                const codigo = [
                    'var x = "texto"',
                    'x++',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(1);
                expect(_saidas).toHaveLength(0);
            });

            it('Pré-incremento em elemento de vetor (++x[0]) muda o vetor', async () => {
                const codigo = [
                    'var x = [66]',
                    'escreva(++x[0])',
                    'escreva(x[0])',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(2);
                expect(_saidas[0]).toBe('67');
                expect(_saidas[1]).toBe('67');
            });

            it('Pós-incremento em elemento de vetor (x[0]++) retorna valor original e muda o vetor', async () => {
                const codigo = [
                    'var x = [66]',
                    'escreva(x[0]++)',
                    'escreva(x[0])',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(2);
                expect(_saidas[0]).toBe('66');
                expect(_saidas[1]).toBe('67');
            });

            it('Pós-decremento em elemento de vetor (x[0]--) retorna valor original e muda o vetor', async () => {
                const codigo = [
                    'var x = [66]',
                    'var z = x[0]--',
                    'escreva(z)',
                    'escreva(x[0])',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(2);
                expect(_saidas[0]).toBe('66');
                expect(_saidas[1]).toBe('65');
            });
        });

        describe('Divisão e exponenciação', () => {
            it('Divisão inteira (//)', async () => {
                const codigo = ['escreva(7 \\ 2)'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('3');
            });

            it.each([
                ['-7 \\ 2', '-4'],
                ['7 \\ -2', '-4'],
                ['-7 \\ -2', '3'],
                ['-7.5 \\ 2', '-4'],
                ['-8 \\ 2', '-4'],
            ])('Divisão inteira arredonda para baixo: %s', async (expressao: string, esperado: string) => {
                const codigo = [`escreva(${expressao})`];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual([esperado]);
            });

            it.each([
                ['-7 % 2', '1'],
                ['7 % -2', '-1'],
                ['-7 % -2', '-1'],
                ['7 % 2', '1'],
                ['-8 % 2', '0'],
                ['-7.5 % 2', '0.5'],
                ['7.5 % 2', '1.5'],
                ['7 % 0', 'NaN'],
            ])('Resto tem o sinal do divisor: %s', async (expressao: string, esperado: string) => {
                const codigo = [`escreva(${expressao})`];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual([esperado]);
            });

            it.each([[-7, 2], [7, -2], [-7, -2], [7, 2], [-8, 2]])(
                'a == (a \\ b) * b + a % b, com a = %d e b = %d',
                async (a: number, b: number) => {
                    const codigo = [`var a = ${a}`, `var b = ${b}`, 'escreva((a \\ b) * b + a % b)'];
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toEqual([String(a)]);
                }
            );

            it('Exponenciação (**)', async () => {
                const codigo = ['escreva(2 ** 10)'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('1024');
            });

            it('Divisão retorna número decimal', async () => {
                const codigo = ['escreva(7 / 2)'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('3.5');
            });
        });

        describe('Atribuição composta em variáveis', () => {
            it('-= subtrai e atribui', async () => {
                const codigo = [
                    'var x = 10',
                    'x -= 3',
                    'escreva(x)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('7');
            });

            it('*= multiplica e atribui', async () => {
                const codigo = [
                    'var x = 4',
                    'x *= 3',
                    'escreva(x)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('12');
            });

            it('/= divide e atribui', async () => {
                const codigo = [
                    'var x = 10',
                    'x /= 2',
                    'escreva(x)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('5');
            });

            it.each([
                [['var n = 10', 'n -= 2 + 3', 'escreva(n)'], '5'],
                [['var n = 1', 'n += 2 - 3', 'escreva(n)'], '0'],
                [['var n = 10', 'n *= 2 + 3', 'escreva(n)'], '50'],
                [['var n = 10', 'n *= 2 * 3', 'escreva(n)'], '60'],
                [['var n = 10', 'n /= 2 + 3', 'escreva(n)'], '2'],
                [['var n = 10', 'n \\= 1 + 2', 'escreva(n)'], '3'],
                [['var n = 10', 'n %= 2 + 5', 'escreva(n)'], '3'],
                [['var n = 10', 'n -= 8 >> 1', 'escreva(n)'], '6'],
                [['var n = 10', 'n -= -2', 'escreva(n)'], '12'],
                [['var v = [10]', 'v[0] -= 2 + 3', 'escreva(v[0])'], '5'],
                [['var d = {"a": 10}', 'd["a"] *= 2 + 3', 'escreva(d["a"])'], '50'],
                [['classe C { n: número construtor() { isto.n = 10 } }', 'var c = C()', 'c.n -= 2 + 3', 'escreva(c.n)'], '5'],
                [['var n = 10', 'para (var i = 0; i < 4; i += 1 + 1) { n -= i + 1 }', 'escreva(n)'], '6'],
            ])('lado direito com mais de uma operação: %j', async (codigo: string[], esperado: string) => {
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual([esperado]);
            });

            it('Erro: -= em texto', async () => {
                const codigo = [
                    'var x = "texto"',
                    'x -= 1',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(1);
                expect(_saidas).toHaveLength(0);
            });
        });

        describe('Primitivas de número', () => {
            it('absoluto() retorna valor absoluto', async () => {
                const codigo = ['escreva((-5).absoluto())'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('5');
            });
        });

        describe('Primitivas de texto', () => {
            it('maiusculo() converte texto para maiúsculas', async () => {
                const codigo = ['escreva("delegua".maiusculo())'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('DELEGUA');
            });

            it('minusculo() converte texto para minúsculas', async () => {
                const codigo = ['escreva("DELEGUA".minusculo())'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('delegua');
            });

            it('tamanho() retorna comprimento do texto', async () => {
                const codigo = ['escreva("abc".tamanho())'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('3');
            });
        });

        describe('Primitivas de vetor', () => {
            it('adicionar() adiciona elemento ao vetor', async () => {
                const codigo = [
                    'var v = [1, 2]',
                    'v.adicionar(3)',
                    'escreva(v)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('[1, 2, 3]');
            });

            it('tamanho() retorna comprimento do vetor', async () => {
                const codigo = ['escreva([1, 2, 3].tamanho())'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('3');
            });
        });

        describe('Primitivas de dicionário', () => {
            it('contem() verifica se chave existe', async () => {
                const codigo = [
                    'var d = {"a": 1}',
                    'escreva(d.contem("a"))',
                    'escreva(d.contem("z"))',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(2);
                expect(_saidas[0]).toBe('verdadeiro');
                expect(_saidas[1]).toBe('falso');
            });
        });

        describe('Expressão falhar', () => {
            it('falhar lança erro que pode ser capturado', async () => {
                const codigo = [
                    'tente {',
                    '    falhar("erro proposital")',
                    '} pegue {',
                    '    escreva("capturou")',
                    '}',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('capturou');
            });

            it('falhar sem mensagem usa "nulo"', async () => {
                const codigo = [
                    'tente {',
                    '    falhar()',
                    '} pegue {',
                    '    escreva("capturou")',
                    '}',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('capturou');
            });
        });

        describe('Funções assíncronas e chamadas encadeadas', () => {
            it('Retorno de função em expressão maior', async () => {
                const codigo = [
                    'função dobrar(n) {',
                    '    retorna n * 2',
                    '}',
                    'escreva(dobrar(5) + 1)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('11');
            });

            it('Chamada de método encadeada', async () => {
                const codigo = ['escreva("  texto com espaços  ".aparar())'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('texto com espaços');
            });
        });

        describe('Lógica seNão-se encadeada', () => {
            it('Múltiplos senão-se são avaliados em ordem', async () => {
                const codigo = [
                    'var x = 3',
                    'se (x == 1) {',
                    '    escreva("um")',
                    '} senão se (x == 2) {',
                    '    escreva("dois")',
                    '} senão se (x == 3) {',
                    '    escreva("três")',
                    '} senão {',
                    '    escreva("outro")',
                    '}',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('três');
            });

            it('Bloco senão é executado quando todas condições falham', async () => {
                const codigo = [
                    'var x = 99',
                    'se (x == 1) {',
                    '    escreva("um")',
                    '} senão se (x == 2) {',
                    '    escreva("dois")',
                    '} senão {',
                    '    escreva("outro")',
                    '}',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('outro');
            });
        });

        describe('Expressão de lista compreensão', () => {
            it('Lista compreensão filtra e transforma elementos', async () => {
                const codigo = [
                    'var pares = [x * 2 para cada x em [1, 2, 3, 4, 5] se x % 2 == 0]',
                    'escreva(pares)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('[4, 8]');
            });

            it('Lista compreensão sem filtro transforma todos os elementos', async () => {
                const codigo = [
                    'var dobros = [x * 2 para cada x em [1, 2, 3]]',
                    'escreva(dobros)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('[2, 4, 6]');
            });
        });

        describe('Extensões de tipo', () => {
            it('Extensão de vetor adiciona método personalizado', async () => {
                const codigo = [
                    'extensão de vetor {',
                    '    primeiro() {',
                    '        retorna isto[0]',
                    '    }',
                    '}',
                    'var lista = [10, 20, 30]',
                    'escreva(lista.primeiro())',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('10');
            });

            it('Extensão de número adiciona método personalizado', async () => {
                const codigo = [
                    'extensão de número {',
                    '    ePositivo() {',
                    '        retorna isto > 0',
                    '    }',
                    '}',
                    'var n = 5',
                    'escreva(n.ePositivo())',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('verdadeiro');
            });
        });

        describe('Classe estática', () => {
            it('Métodos estáticos são acessíveis sem instanciar', async () => {
                const codigo = [
                    'classe estática Matematica {',
                    '    pi() {',
                    '        retorna 3.14159',
                    '    }',
                    '}',
                    'escreva(Matematica.pi())',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('3.14159');
            });
        });

        describe('Negação (!)', () => {
            it('Não de verdadeiro retorna falso', async () => {
                const codigo = ['escreva(!verdadeiro)'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('falso');
            });

            it('Não de falso retorna verdadeiro', async () => {
                const codigo = ['escreva(!falso)'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('verdadeiro');
            });

            it('"nao" de verdadeiro retorna falso', async () => {
                const codigo = ['escreva(nao verdadeiro)'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('falso');
            });

            it('Não de zero retorna verdadeiro (resolve #1421)', async () => {
                const codigo = ['escreva(!0)'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('verdadeiro');
            });

            it('Não de número diferente de zero retorna falso (resolve #1421)', async () => {
                const codigo = ['escreva(!5)'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('falso');
            });

            it('Não de operação bit a bit E com resultado zero retorna verdadeiro (resolve #1421)', async () => {
                const codigo = [
                    'const LIGADO = 0b00001000',
                    'const DESLIGADO = 0b00000000',
                    'var valor = 0',
                    'valor = valor | LIGADO',
                    'escreva(!(valor & DESLIGADO))',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('verdadeiro');
            });

            it('Não de operação bit a bit E dentro de função retornado por se-então (resolve #1422)', async () => {
                const codigo = [
                    'funcao modulo_dois(n) {',
                    '    retorne !(n & 1)',
                    '}',
                    '',
                    'funcao passo_collatz(n) {',
                    '    se modulo_dois(n) {',
                    '        retorne n / 2',
                    '    }',
                    '    retorne (3 * n) + 1',
                    '}',
                    '',
                    'escreva(passo_collatz(4))',
                    'escreva(passo_collatz(5))',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(2);
                expect(_saidas[0]).toBe('2');
                expect(_saidas[1]).toBe('16');
            });
        });

        describe('Mesclagem de dicionários', () => {
            it('Mescla dois dicionários com mesclar()', async () => {
                const codigo = [
                    'var d1 = {"a": 1, "b": 2}',
                    'var d2 = {"c": 3}',
                    'var d3 = d1.mesclar(d2)',
                    'escreva(d3)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toHaveLength(1);
                expect(_saidas[0]).toBe('{"a": 1, "b": 2, "c": 3}');
            });
        });

        describe('Importação do módulo de testes', () => {
            it('Importar "testes" disponibiliza funções de teste', async () => {
                const codigo = [
                    'importar "testes"',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
            });

            it('Importar "testes" com wildcard (*) define variável global', async () => {
                const codigo = [
                    'importar * de "testes"',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
            });
        });

        describe('Operação adição com nulo', () => {
            it('Número + nulo gera erro (issue #1511)', async () => {
                const codigo = ['escreva(1 + nulo)'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(1);
                expect(retornoInterpretador.erros[0].erroInterno.mensagem).toBe(
                    "Operando nulo em operação aritmética '+'."
                );
                expect(_saidas).toHaveLength(0);
            });

            it.each([['5 - nulo'], ['nulo * 2'], ['10 / nulo'], ['nulo % 3'], ['2 ** nulo']])(
                'Operação aritmética com nulo gera erro: %s (issue #1511)',
                async (expressaoAritmetica: string) => {
                    const retornoLexador = lexador.mapear([`escreva(${expressaoAritmetica})`], -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    const retornoInterpretador = await interpretador.interpretar(
                        retornoAvaliadorSintatico.declaracoes
                    );
                    expect(retornoInterpretador.erros).toHaveLength(1);
                    expect(retornoInterpretador.erros[0].erroInterno.mensagem).toContain(
                        'Operando nulo em operação aritmética'
                    );
                }
            );

            it('Texto + nulo continua concatenando (issue #1511)', async () => {
                const codigo = ['escreva("valor: " + nulo)', 'escreva(nulo + "!")'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['valor: nulo', 'nulo!']);
            });

            describe('Coerência de nulo (issue #1506)', () => {
                const executar = async (codigo: string[]) => {
                    const retornoLexador = lexador.mapear(codigo, -1);
                    const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                    expect(retornoAvaliadorSintatico.erros).toHaveLength(0);
                    return await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                };

                it('interpolação de variáveis tipadas nulas escreve nulo', async () => {
                    const retornoInterpretador = await executar([
                        'var b: logico? = nulo',
                        'var n: inteiro? = nulo',
                        'var t: texto = nulo',
                        'escreva("${b} ${n} ${t}")',
                    ]);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toEqual(['nulo nulo nulo']);
                });

                it.each([
                    [['var j: inteiro? = nulo', 'escreva(j++)'], "Operando nulo em operação aritmética '++'."],
                    [['var j: inteiro? = nulo', 'escreva(++j)'], "Operando nulo em operação aritmética '++'."],
                    [['var k = nulo', 'k--'], "Operando nulo em operação aritmética '--'."],
                    [['var k = nulo', '--k'], "Operando nulo em operação aritmética '--'."],
                    [['var v = [nulo]', 'v[0]++'], "Operando nulo em operação aritmética '++'."],
                    [['escreva(-nulo)'], "Operando nulo em operação aritmética '-'."],
                    [['var z: inteiro? = nulo', 'escreva(z + 1)'], "Operando nulo em operação aritmética '+'."],
                    [['funcao f(): inteiro? { }', 'escreva(f() + 1)'], "Operando nulo em operação aritmética '+'."],
                    [['escreva(nulo < 1)'], "Operando nulo em comparação '<'."],
                    [['escreva(1 <= nulo)'], "Operando nulo em comparação '<='."],
                    [['var x = nulo', 'escreva(x > 1)'], "Operando nulo em comparação '>'."],
                    [['var t: texto = nulo', 'escreva(t >= "a")'], "Operando nulo em comparação '>='."],
                ])('Erro em %j', async (codigo: string[], mensagem: string) => {
                    const retornoInterpretador = await executar(codigo);
                    expect(retornoInterpretador.erros).toHaveLength(1);
                    expect(retornoInterpretador.erros[0].erroInterno.mensagem).toBe(mensagem);
                    expect(_saidas).toHaveLength(0);
                });

                it('igualdade com nulo continua funcionando', async () => {
                    const retornoInterpretador = await executar([
                        'var n: inteiro? = nulo',
                        'escreva(n == nulo, n != 1, nulo == nulo)',
                    ]);

                    expect(retornoInterpretador.erros).toHaveLength(0);
                    expect(_saidas).toEqual(['verdadeiro verdadeiro verdadeiro']);
                });
            });
        });

        describe('Funções globais', () => {
            it('escreva simples funciona', async () => {
                const codigo = ["escreva('hello')"];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas.length).toBeGreaterThan(0);
                expect(_saidas[0]).toBe('hello');
            });

            it('arredondar() - diagnóstico: resultado de função global dentro de escreva', async () => {
                const codigo = ['escreva(arredondar(3.14159, 2))'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas.length).toBeGreaterThan(0);
                expect(_saidas[0]).toBe('3.14');
            });

            it('somar() - diagnóstico: resultado de função global dentro de escreva', async () => {
                const codigo = ['escreva(somar([1, 2, 3, 4, 5]))'];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas.length).toBeGreaterThan(0);
                expect(_saidas[0]).toBe('15');
            });
        });

        describe('Fechos léxicos (closures)', () => {
            it('função devolvida por outra continua enxergando a variável capturada depois que a chamada externa retornou', async () => {
                const codigo = [
                    'funcao criarContador() {',
                    '    var contador = 0',
                    '    funcao incrementar() {',
                    '        contador = contador + 1',
                    '        retorna contador',
                    '    }',
                    '    retorna incrementar',
                    '}',
                    '',
                    'var c1 = criarContador()',
                    'escreva(c1())',
                    'escreva(c1())',
                    'escreva(c1())',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['1', '2', '3']);
            });

            it('duas chamadas da mesma fábrica produzem fechos independentes, sem compartilhar estado', async () => {
                const codigo = [
                    'funcao criarContador() {',
                    '    var contador = 0',
                    '    funcao incrementar() {',
                    '        contador = contador + 1',
                    '        retorna contador',
                    '    }',
                    '    retorna incrementar',
                    '}',
                    '',
                    'var c1 = criarContador()',
                    'var c2 = criarContador()',
                    'escreva(c1())',
                    'escreva(c1())',
                    'escreva(c2())',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['1', '2', '1']);
            });

            it('fecho chamado recursivamente não perde a variável capturada nem mistura chamadas', async () => {
                const codigo = [
                    'funcao criarSomador(total) {',
                    '    funcao somarAte(n) {',
                    '        se (n <= 0) {',
                    '            retorna total',
                    '        }',
                    '        total = total + n',
                    '        retorna somarAte(n - 1)',
                    '    }',
                    '    retorna somarAte',
                    '}',
                    '',
                    'var somador = criarSomador(0)',
                    'escreva(somador(3))',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                // 0 + 3 + 2 + 1 = 6
                expect(_saidas).toEqual(['6']);
            });

            it('closure passada como argumento e invocada de dentro de uma função nativa (vetor.mapear) continua funcionando (caso não-escapante)', async () => {
                const codigo = [
                    'var fator = 10',
                    'var resultado = [1, 2, 3].mapear(funcao(x) { retorna x * fator })',
                    'escreva(resultado)',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas[0]).toBe('[10, 20, 30]');
            });

            it('método de classe que devolve uma função interna preserva acesso a `isto` mesmo após a chamada do método retornar', async () => {
                const codigo = [
                    'classe Contador {',
                    '    valor: numero',
                    '',
                    '    construtor() {',
                    '        isto.valor = 0',
                    '    }',
                    '',
                    '    fabricarIncrementador() {',
                    '        funcao incrementar() {',
                    '            isto.valor = isto.valor + 1',
                    '            retorna isto.valor',
                    '        }',
                    '        retorna incrementar',
                    '    }',
                    '}',
                    '',
                    'var c = Contador()',
                    'var incrementar = c.fabricarIncrementador()',
                    'escreva(incrementar())',
                    'escreva(incrementar())',
                ];
                const retornoLexador = lexador.mapear(codigo, -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const retornoInterpretador = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);

                expect(retornoInterpretador.erros).toHaveLength(0);
                expect(_saidas).toEqual(['1', '2']);
            });
        });
    });

    describe('Propagação de erros, primitivas e tipos (jsvm)', () => {
        let _saidas: string[] = [];

        const executar = async (codigo: string[]) => {
            _saidas = [];
            const funcaoSaida = (texto: string) => {
                _saidas.push(texto);
            };
            const lexador = new Lexador();
            const avaliadorSintatico = new AvaliadorSintatico();
            const interpretador = new Interpretador(process.cwd(), false, funcaoSaida, funcaoSaida);
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(
                lexador.mapear(codigo, -1),
                -1
            );
            expect(retornoAvaliadorSintatico.erros).toHaveLength(0);
            return interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
        };

        describe('Erros dentro de chamadas e blocos', () => {
            it('tente/pegue captura falhar dentro de função chamada', async () => {
                const retorno = await executar([
                    'funcao f() { falhar "boom" }',
                    'tente {',
                    '    f()',
                    '    escreva("não deveria executar")',
                    '} pegue (erro) {',
                    '    escreva("pegou")',
                    '}',
                    'escreva("depois")',
                ]);
                expect(retorno.erros).toHaveLength(0);
                expect(_saidas).toEqual(['pegou', 'depois']);
            });

            it('tente/pegue captura falhar em funções aninhadas', async () => {
                const retorno = await executar([
                    'funcao g() { falhar "boom" }',
                    'funcao f() {',
                    '    g()',
                    '    escreva("não deveria executar")',
                    '}',
                    'tente { f() } pegue (erro) { escreva("pegou " + erro.mensagem) }',
                ]);
                expect(retorno.erros).toHaveLength(0);
                expect(_saidas).toEqual(['pegou boom']);
            });

            it('tente/pegue captura erro dentro de laço', async () => {
                const retorno = await executar([
                    'tente {',
                    '    para (var i = 0; i < 3; i++) { falhar "boom" }',
                    '} pegue (erro) { escreva("pegou") }',
                ]);
                expect(retorno.erros).toHaveLength(0);
                expect(_saidas).toEqual(['pegou']);
            });

            it('tente/pegue captura erro em argumento de escreva', async () => {
                const retorno = await executar([
                    'funcao f() { falhar "boom" }',
                    'tente { escreva(f()) } pegue (erro) { escreva("pegou") }',
                ]);
                expect(retorno.erros).toHaveLength(0);
                expect(_saidas).toEqual(['pegou']);
            });

            it('Erro dentro de função interrompe a execução', async () => {
                const retorno = await executar([
                    'funcao f() { falhar "boom" }',
                    'funcao h() {',
                    '    f()',
                    '    escreva("não deveria executar")',
                    '}',
                    'h()',
                    'escreva("não deveria executar")',
                ]);
                expect(retorno.erros).toHaveLength(1);
                expect(_saidas).toHaveLength(0);
            });

            it('Erro dentro de laço interrompe a execução', async () => {
                const retorno = await executar([
                    'para (var i = 0; i < 3; i++) { falhar "boom" }',
                    'escreva("não deveria executar")',
                ]);
                expect(retorno.erros).toHaveLength(1);
                expect(_saidas).toHaveLength(0);
            });

            it('tente sem pegue executa finalmente e propaga o erro', async () => {
                const retorno = await executar([
                    'funcao f() { falhar "boom" }',
                    'tente { f() } finalmente { escreva("fim") }',
                    'escreva("não deveria executar")',
                ]);
                expect(retorno.erros).toHaveLength(1);
                expect(_saidas).toEqual(['fim']);
            });

            it('Erro é registrado na linha em que ocorreu', async () => {
                const retorno = await executar([
                    'funcao f() {',
                    '    escreva("a")',
                    '    falhar "boom"',
                    '}',
                    'f()',
                ]);
                expect(retorno.erros).toHaveLength(1);
                expect(retorno.erros[0].linha).toBe(3);
            });

            it('Mensagem de método inexistente usa o nome do método', async () => {
                const retorno = await executar(['var d = {"a": 1}', 'd.metodoInexistente("a")']);
                expect(retorno.erros).toHaveLength(1);
                expect(retorno.erros[0].erroInterno.message).toBe(
                    'Chamada de função ou método inexistente: metodoInexistente'
                );
            });
        });

        describe('Primitivas', () => {
            it('dicionário.obter com e sem valor padrão', async () => {
                const retorno = await executar([
                    'var d = {"a": 1}',
                    'escreva(d.obter("a", 0))',
                    'escreva(d.obter("b", 0))',
                    'escreva(d.obter("b"))',
                ]);
                expect(retorno.erros).toHaveLength(0);
                expect(_saidas).toEqual(['1', '0', 'nulo']);
            });

            it('texto.contem e vetor.contem são sinônimos de inclui', async () => {
                const retorno = await executar([
                    'escreva("0123456789".contem("5"))',
                    'escreva("abc".contém("z"))',
                    'escreva([" ", "\\n"].contem(" "))',
                    'escreva([1, 2].contem(3))',
                ]);
                expect(retorno.erros).toHaveLength(0);
                expect(_saidas).toEqual(['verdadeiro', 'falso', 'verdadeiro', 'falso']);
            });
        });

        describe('tipo de com grafias sem acento', () => {
            it('Nomes de tipos acentuados são iguais às grafias sem acento', async () => {
                const retorno = await executar([
                    'const t = tipo de verdadeiro',
                    'escreva(t == "logico")',
                    'escreva(t == "lógico")',
                    'escreva((tipo de 1) == "numero")',
                    'escreva((tipo de {}) == "dicionario")',
                    'escreva(t != "logico")',
                    'escreva(t == "texto")',
                    'escreva("abc" == "abd")',
                ]);
                expect(retorno.erros).toHaveLength(0);
                expect(_saidas).toEqual([
                    'verdadeiro',
                    'verdadeiro',
                    'verdadeiro',
                    'verdadeiro',
                    'falso',
                    'falso',
                    'falso',
                ]);
            });
        });
    });
});

describe('Interpretador - casos adicionais', () => {
    const executar = async (codigo: string[]) => {
        const saidas: string[] = [];
        const funcaoSaida = (texto: string) => saidas.push(texto);
        const lexador = new Lexador();
        const avaliadorSintatico = new AvaliadorSintatico();
        const interpretador = new Interpretador(process.cwd(), false, funcaoSaida, funcaoSaida);
        const retornoLexador = lexador.mapear(codigo, -1);
        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
        expect(retornoAvaliadorSintatico.erros).toHaveLength(0);
        const retorno = await interpretador.interpretar(retornoAvaliadorSintatico.declaracoes);
        const erros = retorno.erros.map(
            (erro: any) => erro.erroInterno?.message ?? erro.mensagem ?? erro.message ?? String(erro)
        );
        return { saidas, erros };
    };

    it.each([
        [['var t = [(1, 2, 3)]', 'escreva(t[-1])', 'escreva(t[0])'], ['3', '1']],
        [['var t = (1, 2, 3)', 'escreva(t.paraVetor())'], ['[1, 2, 3]']],
        [['var d = {"a": 1}', 'var f = d.chaves', 'escreva(f())'], ['["a"]']],
        [['var d = {"a": 1}', 'escreva(d.a)', 'escreva(d.x)'], ['1', 'nulo']],
        [['var v = [1, 2]', 'var f = v.tamanho', 'escreva(f())'], ['2']],
        [['classe A { m() { retorna 1 } }', 'var a = A()', 'var f = a.m', 'escreva(f())'], ['1']],
        [
            ['classe L { nome: texto { obter; definir; } }', 'classe S mescla L { }', 'var s = S()', 's.nome = "x"', 'escreva(s.nome)'],
            ['x'],
        ],
        [
            ['funcao f() { }', 'escreva(tipo de f)', 'funcao g(): texto { retorna "a" }', 'escreva(tipo de g)'],
            ['função<vazio>', 'função<texto>'],
        ],
        [['classe A { }', 'escreva(tipo de A)', 'var a = A()', 'escreva(tipo de a)'], ['A', 'A']],
        [['escreva({"a": verdadeiro})'], ['{"a": "verdadeiro"}']],
        [['var v = [1, 2]', 'v[-1] = 9', 'escreva(v)'], ['[1, 9]']],
        [['var d = {"a": 1}', 'd.b = 2', 'escreva(d)'], ['{"a": 1, "b": 2}']],
        [['funcao f() { retorna [1, 2] }', 'escreva(f()[0])'], ['1']],
        [['var v = [1, 2, 3]', 'escreva(v[1:])', 'escreva(v[:2])', 'var s = "abcd"', 'escreva(s[1:3])'], ['[2, 3]', '[1, 2]', 'bc']],
        [['var t = [(1, 2, 3)]', 'escreva(t[0:2])'], ['(1, 2)']],
        [['var i = 0', 'fazer { i = i + 1; se i == 2 { continua } } enquanto i < 3', 'escreva(i)'], ['3']],
        [['funcao f() { enquanto verdadeiro { retorna 5 } }', 'escreva(f())'], ['5']],
        [['funcao f() { fazer { retorna 5 } enquanto verdadeiro }', 'escreva(f())'], ['5']],
        // `++` e `--` em uma nova linha são pré-fixados da próxima declaração.
        [['var x = 5', 'x--', '--x', 'escreva(x)'], ['3']],
        [['var x = 5', '--x', 'escreva(x)'], ['4']],
        [['var x = 5', 'x++', '++x', 'escreva(x)'], ['7']],
        [['funcao f() { var i = 0; fazer { i = i + 1; se i == 3 { retorna i } } enquanto verdadeiro }', 'escreva(f())'], ['3']],
        [['funcao f() { para (var i = 0; i < 3; i++) { retorna i } }', 'escreva(f())'], ['0']],
        [['funcao f() { para cada x em [1, 2] { retorna x } }', 'escreva(f())'], ['1']],
        [['var a = nulo', 'escreva(a ?: 3)'], ['3']],
        [['var f = funcao() { }', 'escreva(f())'], ['nulo']],
        [['escreva(longo(2) + 1)'], ['3']],
        [['var v = [x * 2 para cada x em [1, 2, 3] se x > 1]', 'escreva(v)'], ['[4, 6]']],
        [['var a = 1', 'escreva("${a < 2} ${a == 1} ${a != 1} ${a >= 2} ${!verdadeiro}")'], ['verdadeiro verdadeiro falso falso falso']],
        [['var a = 6', 'escreva("${a & 3} ${a | 1} ${a ^ 2} ${a << 1} ${a >> 1}")'], ['2 7 4 12 3']],
        // Issue #1500: atribuição usada como valor.
        [['var x = 0', 'var a = 0', 'x = a = 7', 'escreva(x)', 'escreva(a)'], ['7', '7']],
        [['var x = 0', 'var y = 0', 'var b = x = y = 2', 'escreva(b, x, y)'], ['2 2 2']],
        [['var x = 0', 'var w = 1 + (x = 6)', 'escreva(w, x)'], ['7 6']],
        [['var v = [1]', 'var w = v[0] = 9', 'escreva(w, v)'], ['9 [9]']],
        [['var d = {"a": 1}', 'var w = d["a"] = 5', 'escreva(w)'], ['5']],
        [['var x = 0', 'var v = [0]', 'x = v[0] = 3', 'escreva(x, v)'], ['3 [3]']],
        // Issue #1501: `**=`, alvo avaliado uma única vez, propriedades e elementos aninhados.
        [['var x = 2', 'x **= 3', 'escreva(x)'], ['8']],
        [
            ['var v = [1, 2]', 'var i = 0', 'funcao p(): inteiro { i = i + 1 retorna i }', 'v[p()] += 10', 'escreva(v)', 'escreva(i)'],
            ['[1, 12]', '1'],
        ],
        [
            ['var v = [1, 2, 10]', 'var i = 0', 'funcao p(): inteiro { i = i + 1 retorna i }', 'v[p()]++', 'escreva(v)', 'escreva(i)'],
            ['[1, 3, 10]', '1'],
        ],
        [
            ['var v = [1, 2, 10]', 'var i = 0', 'funcao p(): inteiro { i = i + 1 retorna i }', 'escreva(--v[p()])', 'escreva(v)', 'escreva(i)'],
            ['1', '[1, 1, 10]', '1'],
        ],
        [
            ['classe P { n: inteiro }', 'var p = P()', 'p.n = 5', 'p.n++', '++p.n', 'escreva(p.n)', 'var g = --p.n', 'escreva(g, p.n)', 'p.n **= 2', 'escreva(p.n)'],
            ['7', '6 6', '36'],
        ],
        [['var d = {"a": [1]}', 'd["a"][0] += 1', 'escreva(d)'], ['{"a": [2]}']],
        [['var m = [[1, 2], [3, 4]]', 'm[1][0] *= 5', 'm[-1][-1] -= 1', 'escreva(m)'], ['[[1, 2], [15, 3]]']],
        [['classe P { v: vetor }', 'var p = P()', 'p.v = [1, 2]', 'p.v[0] += 1', 'p.v[1]++', 'escreva(p.v)'], ['[2, 3]']],
        // Issue #1502: índices negativos em atribuição composta e método direto num intervalo.
        [['var u = [1, 2]', 'u[-1] += 5', 'escreva(u)', 'u[-2] -= 1', 'escreva(u)'], ['[1, 7]', '[0, 7]']],
        [['var v = [1, 2, 3]', 'escreva(v[0:2].tamanho())', 'escreva(v[1:].inverter())'], ['2', '[3, 2]']],
        // Issue #1503: membros de dicionário são verificados só em execução.
        [['var d = {"f": funcao() { retorna 1 }}', 'escreva(d.f())', 'd.f()', 'var r = d.f()', 'escreva(r)'], ['1', '1']],
        // Parâmetros com tipo composto não devem sofrer duplo empacotamento ao receber variáveis.
        [
            [
                'funcao lerEntrada(entrada: dicionário): texto { var c: texto[] = entrada["caminho"] retorna texto(c.tamanho()) }',
                'var entradas: vetor = []',
                'var ent: dicionário = {"caminho": ["a", "b", "c"], "dado": 1}',
                'entradas.adicionar(ent)',
                'var item: dicionário = entradas[0]',
                'escreva(lerEntrada(item))',
            ],
            ['3'],
        ],
        [
            [
                'funcao somar(itens: inteiro[]): inteiro { retorna itens[0] + itens[1] }',
                'var v: inteiro[] = [10, 20]',
                'escreva(somar(v))',
            ],
            ['30'],
        ],
        // Primitivas de texto: comecaCom / começaCom e encontrarUltimo / encontrarÚltimo.
        [
            [
                'var s: texto = "um dois um"',
                'escreva(s.comecaCom("um"), s.começaCom("dois"))',
                'escreva(s.encontrarUltimo("um"), s.encontrarÚltimo("um", 5), s.encontrarUltimo("x"))',
            ],
            ['verdadeiro falso', '8 0 -1'],
        ],
        // Issue #1543: vetor e dicionário passados por variável a parâmetro com tipo composto.
        [
            [
                'var v = [1, 2]',
                'funcao f(u: inteiro[]) { escreva(u); escreva(u[0]); u[0]++; escreva(u[0]) }',
                'f(v)',
                'escreva(v)',
            ],
            ['[1, 2]', '1', '2', '[2, 2]'],
        ],
        [
            [
                'var x = {"a": 1}',
                'funcao f(d: dicionario<texto, inteiro>): dicionario<texto, inteiro> { retorna d }',
                'escreva(f(x))',
            ],
            ['{"a": 1}'],
        ],
        // Issue #1544: operador += com caractere (índice de texto ou literal de caractere).
        [
            [
                'var s = "ab"',
                'var x = ""',
                'x += s[0]',
                "x += 'c'",
                'escreva(x)',
            ],
            ['ac'],
        ],
        [
            [
                "var c = 'a'",
                'c += "b"',
                'escreva(c)',
            ],
            ['ab'],
        ],
        // Issue #1545: paraTexto() de tupla, vetores de tuplas e vetores de objetos.
        [
            ['var t = (1, "a")', 'escreva(t.paraTexto())', 'var d = [(1, "a")]', 'escreva(d.paraTexto())'],
            ['(1, "a")', '(1, "a")'],
        ],
        [
            ['escreva([(1, 2), (3, 4)])', 'escreva([(1, 2),])', 'escreva([(1 + 2)])'],
            ['[(1, 2), (3, 4)]', '[(1, 2)]', '[3]'],
        ],
        [
            ['classe P { }', 'escreva([P()])'],
            ['[<[ P métodos=[] propriedades=[] ]>]'],
        ],
        // Issue #1499: notação científica no lexador e micro-lexador.
        [
            ['var o = 1e3', 'escreva(o)'],
            ['1000'],
        ],
        [
            [
                'escreva(1e3)',
                'escreva(2.5e-3)',
                'escreva(1E6)',
                'escreva(1e+3)',
                'escreva(-1e3)',
                'escreva(1e2 + 5e1)',
                'escreva("${1e3}")',
            ],
            ['1000', '0.0025', '1000000', '1000', '-1000', '150', '1000'],
        ],
        // Issue #1557: escreva de dicionários com espaços após ':' e ',', coerente com vetores e tuplas.
        [
            [
                'escreva([1, "a"])',
                'escreva((1, "a"))',
                'escreva({"a": [1, "b"]})',
                'escreva({"msg": "a,b:c", "vazio": {}})',
            ],
            ['[1, "a"]', '(1, "a")', '{"a": [1, "b"]}', '{"msg": "a,b:c", "vazio": {}}'],
        ],
        // Issue #1553: primitivas de tupla (como paraTexto()) ao inicializar variáveis.
        [
            [
                'var t = (1, "a")',
                'var s = t.paraTexto()',
                'var v = t.paraVetor()',
                'var n = t.tamanho()',
                'escreva(s)',
                'escreva(v)',
                'escreva(n)',
            ],
            ['(1, "a")', '[1, "a"]', '2'],
        ],
        // Issue #1558: variável iniciada com nulo tratada como qualquer (aceita acesso por índice após reatribuição).
        [
            [
                'var g = nulo',
                'g = [1, 2]',
                'escreva(g[0])',
                'var d = nulo',
                'd = {"a": 42}',
                'escreva(d["a"])',
            ],
            ['1', '42'],
        ],
        // Issue #1556: vetores ficam no montão e mantêm a mesma referência ao passar para parâmetro T[];
        // para passar por valor (cópia independente), usa-se `clonar()`.
        [
            [
                'var guardado: inteiro[] = []',
                'funcao guardar(v: inteiro[]) { guardado = v }',
                'var v = [1, 2]',
                'guardar(v)',
                'v[0] = 9',
                'escreva(guardado[0])',
                'var guardadoCopia: inteiro[] = []',
                'funcao guardarCopia(u: inteiro[]) { guardadoCopia = u }',
                'var w = [1, 2]',
                'guardarCopia(clonar(w))',
                'w[0] = 9',
                'escreva(guardadoCopia[0])',
            ],
            ['9', '1'],
        ],
        // Issue #1555: conferência de tipo na declaração também verifica valores em tempo de execução no interpretador.
        [
            [
                'funcao f() { retorna "a" }',
                'tente {',
                '    var x: inteiro = f()',
                '    escreva(x)',
                '} pegue (erro) {',
                '    escreva("pegou")',
                '}',
            ],
            ['pegou'],
        ],
    ])('Executa %j', async (codigo: string[], saidasEsperadas: string[]) => {
        const { saidas, erros } = await executar(codigo);
        expect(erros).toHaveLength(0);
        expect(saidas).toEqual(saidasEsperadas);
    });

    it.each([
        [['var t = [(1, 2, 3)]', 'escreva(t[1.5])'], 'Somente inteiros podem ser usados para indexar uma tupla.'],
        // Issue #1502: escrita por índice segue as regras da leitura; limites de intervalo inteiros.
        [['var v = [1, 2, 3, 4]', 'v[-5] = 1'], 'Índice do vetor fora do intervalo.'],
        [['var w = [1, 2]', 'w[5] = 9'], 'Índice do vetor fora do intervalo.'],
        [['var w = [1, 2]', 'w[2] = 9'], 'Índice do vetor fora do intervalo.'],
        [['var v = []', 'v[0] = 1'], 'Índice do vetor fora do intervalo.'],
        [['var u = [1, 2]', 'u[5] += 1'], 'Índice do vetor fora do intervalo.'],
        [['var v = [1, 2]', 'v[0.5] = 3'], 'Somente inteiros podem ser usados para indexar um vetor.'],
        [['var v = [1, 2]', 'v["a"] = 3'], 'Somente inteiros podem ser usados para indexar um vetor.'],
        [['var v = [1, 2, 3]', 'escreva(v[0.5:2])'], 'Somente inteiros podem ser usados nos limites e no passo de um intervalo.'],
        [['var v = [1, 2, 3]', 'escreva(v[0:3:1.5])'], 'Somente inteiros podem ser usados nos limites e no passo de um intervalo.'],
        [['escreva("abc"[0.5:2])'], 'Somente inteiros podem ser usados nos limites e no passo de um intervalo.'],
        [['var t = [(1, 2, 3)]', 'escreva(t[7])'], 'Índice da tupla fora de intervalo.'],
        [['classe A { }', 'var a = A()', 'escreva(a.inexistente())'], "Método ou propriedade 'inexistente' não encontrado em 'A'."],
        [['var x = nulo', 'escreva(x.a)'], "Não é possível acessar a propriedade 'a' de um valor nulo."],
        [['var x = 1', 'x.y = 2'], 'Somente instâncias e dicionários podem possuir campos.'],
        [['escreva(-"a")'], 'Operando precisa ser um número.'],
    ])('Erro em %j', async (codigo: string[], mensagem: string) => {
        const { erros } = await executar(codigo);
        expect(erros[0]).toContain(mensagem);
    });
});
