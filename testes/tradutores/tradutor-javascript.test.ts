import * as vm from 'vm';

import { Binario, Variavel, Literal } from '../../fontes/construtos';
import { Se, Bloco, Escreva } from '../../fontes/declaracoes';
import { Lexador, Simbolo } from '../../fontes/lexador';
import { InterpretadorBase } from '../../fontes/interpretador';
import { TradutorJavaScript } from '../../fontes/tradutores/tradutor-javascript';
import { AvaliadorSintatico } from '../../fontes/avaliador-sintatico';

import tiposDeSimbolos from '../../fontes/tipos-de-simbolos/delegua';

describe('Tradutor Delégua -> JavaScript', () => {
    const tradutor: TradutorJavaScript = new TradutorJavaScript();

    describe('Programático', () => {
        it('se -> if, programático', async () => {
            const se = new Se(
                new Binario(
                    -1,
                    new Variavel(-1, new Simbolo(tiposDeSimbolos.IDENTIFICADOR, 'a', null, 1, -1)),
                    new Simbolo(tiposDeSimbolos.IGUAL_IGUAL, '', null, 1, -1),
                    new Literal(-1, 1, 1)
                ),
                new Bloco(-1, 1, [new Escreva(2, -1, [new Literal(-1, 1, 10)])]),
                null,
                null
            );
            const resultado = tradutor.traduzir([se]);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/if/i);
            expect(resultado).toMatch(/a === 1/i);
            expect(resultado).toMatch(/console\.log\(10\)/i);
        });
    });

    describe('Código', () => {
        let lexador: Lexador;
        let avaliadorSintatico: AvaliadorSintatico;

        beforeEach(() => {
            lexador = new Lexador();
            avaliadorSintatico = new AvaliadorSintatico();
        });

        it('Literais com primitivas', async () => {
            const retornoLexador = lexador.mapear(
                ['[1, 2, 3].adicionar(1)'],
                -1
            );

            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);

            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/\[1, 2, 3\].push\(1\)/i);
        });

        it('número decimal com parte fracionária zero preserva o ponto decimal (resolve #1407)', async () => {
            const retornoLexador = lexador.mapear(['escreva(10.0)'], -1);

            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);

            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/console\.log\(10\.0\)/i);
        });

        describe('Tipo real explícito sempre com parte decimal (resolve #1407)', () => {
            it('variável real inicializada com literal inteiro -> 10.0', async () => {
                const retornoLexador = lexador.mapear(['var x: real = 10'], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);

                expect(resultado).toMatch(/let x = 10\.0/i);
            });

            it('constante real inicializada com literal inteiro -> 10.0', async () => {
                const retornoLexador = lexador.mapear(['fixo x: real = 10'], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);

                expect(resultado).toMatch(/const x = 10\.0/i);
            });

            it('variável real inicializada com variável número -> conversão explícita', async () => {
                const retornoLexador = lexador.mapear(['var y = 10', 'var x: real = y'], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);

                expect(resultado).toMatch(/let x = Number\(y\)/i);
            });

            it('função com retorno tipado real e literal inteiro -> 10.0', async () => {
                const retornoLexador = lexador.mapear(
                    ['funcao f(): real {', '    retorna 10', '}'],
                    -1
                );
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);

                expect(resultado).toMatch(/return 10\.0/i);
            });

            it('função com retorno tipado real e variável número -> conversão explícita', async () => {
                const retornoLexador = lexador.mapear(
                    ['funcao f(): real {', '    var y = 10', '    retorna y', '}'],
                    -1
                );
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);

                expect(resultado).toMatch(/return Number\(y\)/i);
            });

            it('real(10) converte para Number(10.0)', async () => {
                const retornoLexador = lexador.mapear(['escreva(real(10))'], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);

                expect(resultado).toMatch(/console\.log\(Number\(10\.0\)\)/i);
            });

            it('real(y) com y número converte para Number(y)', async () => {
                const retornoLexador = lexador.mapear(['var y = 10', 'escreva(real(y))'], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);

                expect(resultado).toMatch(/console\.log\(Number\(y\)\)/i);
            });
        });

        it('escreva com interpolação de valores lógicos e não lógicos', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'escreva("${verdadeiro}")',
                    'escreva("${falso}")',
                    'escreva("${nulo}")',
                    'escreva("test: ${verdadeiro} - ${falso} - ${nulo}")',
                    'escreva("um texto qualquer")',
                    'escreva("123")',
                    'escreva(321)'
                ],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/console\.log\(\`\$\{true\}\`\)/);
            expect(resultado).toMatch(/console\.log\(\`\$\{false\}\`\)/);
            expect(resultado).toMatch(/console\.log\(\`\$\{null\}\`\)/);
            expect(resultado).toMatch(/console\.log\(\`test: \$\{true\} - \$\{false\} - \$\{null\}\`\)/);
            expect(resultado).toMatch(/console\.log\(\'um texto qualquer\'\)/i);
            expect(resultado).toMatch(/console\.log\(\'123'\)/i);
            expect(resultado).toMatch(/console\.log\(321\)/i);
        });

        it('escreva chave e valor de dicionário', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'escreva({',
                    '  \'chave 1\': \'valor\',',
                    '  \'chave 2\': 2,',
                    '})',
                ],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/console\.log\(\{\'chave 1\':\'valor\',\'chave 2\':2,\}\)/i);
        });

        it('acesso de propriedade de dicionário sem chamada de método (resolve #1404)', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'var obj = {',
                    '  \'nome\': "Fernando",',
                    '}',
                    '',
                    'escreva(obj.nome)',
                ],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/console\.log\(obj\.nome\)/i);
        });

        it('funções nativas', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'var vetor = [1, 2];',
                    'vetor.adicionar(3);',
                    'vetor.empilhar(4);',
                    'vetor.removerUltimo();',
                    'vetor.tamanho();',
                    'vetor.inverter();',
                    'vetor.removerPrimeiro();',

                    'var nome = \'delégua > égua\';',
                    'nome = nome.maiusculo();',
                    'nome = nome.minusculo();',
                ],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/let vetor = \[1, 2\]/i);
            expect(resultado).toMatch(/vetor.push\(3\)/i);
            expect(resultado).toMatch(/vetor.push\(4\)/i);
            expect(resultado).toMatch(/vetor.pop\(\)/i);
            expect(resultado).toMatch(/vetor.length/i);
            expect(resultado).toMatch(/vetor.toReversed\(\)/i);
            expect(resultado).toMatch(/vetor.shift\(\)/i);

            expect(resultado).toMatch(/nome.toUpperCase\(\)/i);
            expect(resultado).toMatch(/nome.toLowerCase\(\)/i);
        });

        it('falhar - throw de literal', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'falhar \"erro inesperado!\"',
                ],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/throw 'erro inesperado!'/i);
        });

        it('falhar - throw de variável', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'var msg = \'erro inesperado!\'',
                    'falhar msg',
                ],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/let msg = \'erro inesperado!\'/i);
            expect(resultado).toMatch(/throw msg/i);
        });

        it('tipo de - typeof', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'escreva(tipo de 1)',
                    'escreva(tipo de -1)',
                    'escreva(tipo de \'2\')',
                    'escreva(tipo de nulo)',
                    'escreva(tipo de [1, 2, 3])',
                    'funcao teste() { escreva(\'Olá Mundo!\') }',
                    'escreva(tipo de teste())',
                    'classe Cachorro {}',
                    'escreva(tipo de Cachorro)'
                ],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/typeof 1/i);
            expect(resultado).toMatch(/typeof -1/i);
            expect(resultado).toMatch(/typeof \'2\'/i);
            expect(resultado).toMatch(/typeof null/i);
            expect(resultado).toMatch(/typeof teste/i);
            expect(resultado).toMatch(/typeof \[1, 2, 3\]/i);
            expect(resultado).toMatch(/typeof Cachorro/i);
        });

        it('bit a bit', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'escreva(8 | 1)',
                    'escreva(8 & 1)',
                    'escreva(8 ^ 1)',
                    'escreva(~2)',
                    'var a = 3',
                    'var c = -a + 3'
                ],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/console\.log\(8 | 1\)/i);
            expect(resultado).toMatch(/console\.log\(8 & 1\)/i);
            expect(resultado).toMatch(/console\.log\(8 \^ 1\)/i);
            expect(resultado).toMatch(/console\.log\(~2\)/i);
            expect(resultado).toMatch(/let a = 3/i);
            expect(resultado).toMatch(/let c = -a \+ 3/i);
        });

        it('vetor acesso indice -> array/index', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'var vetor = [1, \'2\']',
                    'vetor[0] = 3',
                    'vetor[1] = vetor[0]'
                ],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/let vetor = \[1, \'2\'\];/i);
            expect(resultado).toMatch(/vetor\[0\] = 3/i);
            expect(resultado).toMatch(/vetor\[1\] = vetor\[0\]/i);
        });

        it('vetor -> array - com valores', async () => {
            const retornoLexador = lexador.mapear(
                ['var vetor = [1, \'2\']'],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/let vetor = \[1, \'2\'\];/i);
        });

        it('vetor -> array - vazio', async () => {
            const retornoLexador = lexador.mapear(
                ['var vetor = []'],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/let vetor = \[\]/i);
        });

        it('declarando variável const/constante/fixo', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'const a = 1;',
                    'constante b = 2;',
                    'fixo c = 3;',
                    'const d, f, g = 1, 2, 3'
                ],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/const a = 1;/i);
            expect(resultado).toMatch(/const b = 2;/i);
            expect(resultado).toMatch(/const c = 3;/i);
            expect(resultado).toMatch(/const d = 1;/i);
            expect(resultado).toMatch(/const f = 2;/i);
            expect(resultado).toMatch(/const g = 3;/i);
        });

        it('declarando variável não inicializada', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'var a;',
                    'variavel b;',
                    'var c, d, f = 1, 2, 3'
                ],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/let a;/i);
            expect(resultado).toMatch(/let b;/i);
            expect(resultado).toMatch(/let c = 1;/i);
            expect(resultado).toMatch(/let d = 2;/i);
            expect(resultado).toMatch(/let f = 3;/i);
        });

        it('definindo funcao com variavel', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'var a = funcao(parametro1, parametro2) { escreva(\'Oi\')\nescreva(\'Olá\') }',
                    'a(1, 2)'
                ],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/let a = function\(parametro1, parametro2\) {/i);
            expect(resultado).toMatch(/console\.log\('Oi'\)/i);
            expect(resultado).toMatch(/console\.log\('Olá'\)/i);
            expect(resultado).toMatch(/a\(1, 2\)/i);
        });

        it('herda -> extends', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'classe Animal {',
                    '    corre() {',
                    '        escreva("correndo");',
                    '    }',
                    '}',
                    'classe Cachorro herda Animal {}',
                    'var thor = Cachorro();',
                    'thor.corre();',
                ],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/export class Animal {/i);
            expect(resultado).toMatch(/corre\(\)/i);
            expect(resultado).toMatch(/console\.log\('correndo'\)/i);
            expect(resultado).toMatch(/class Cachorro extends Animal {/i);
            expect(resultado).toMatch(/let thor = new Cachorro\(\)/i);
            expect(resultado).toMatch(/thor.corre\(\)/i);
        });

        it('agrupamento', async () => {
            const retornoLexador = lexador.mapear(
                ['var agrupamento = (2 * 2) + 5 - 1 ** (2 + 3 - 4)', 'escreva(agrupamento)'],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/let agrupamento = \(2 \* 2\) \+ 5 - 1 \** \(2 \+ 3 - 4\)/i);
            expect(resultado).toMatch(/console\.log\(agrupamento\)/i);
        });

        it('enquanto -> while', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'var i = 0;',
                    'fazer {',
                    '    escreva(i);',
                    '    i = i + 1;',
                    '} enquanto (i < 5)'
                ],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/let i = 0/i);
            expect(resultado).toMatch(/do {/i);
            expect(resultado).toMatch(/console\.log\(i\)/i);
            expect(resultado).toMatch(/i = i \+ 1/i);
            expect(resultado).toMatch(/}/i);
            expect(resultado).toMatch(/while \(i < 5\)/i);
        });

        it('enquanto -> do while', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'enquanto (verdadeiro) {',
                    '    escreva("sim");',
                    '}'
                ], -1);
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/while \(true\) {/i);
            expect(resultado).toMatch(/console\.log\('sim'\)/i);
            expect(resultado).toMatch(/}/i);
        });

        it('enquanto -> while', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'enquanto (verdadeiro) {',
                    "    escreva('sim');",
                    '}'
                ], -1);
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/while \(true\) {/i);
            expect(resultado).toMatch(/console\.log\(\'sim\'\)/i);
            expect(resultado).toMatch(/}/i);
        });

        it('isto -> this', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'classe Teste {',
                    '    construtor(abc){',
                    '        isto.valor = abc',
                    '    }',
                    '    mostrarValor() {',
                    '        escreva(isto.valor)',
                    '    }',
                    '}',
                    'var teste = Teste(100);',
                    'teste.mostrarValor()',
                ],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/export class Teste {/i);
            expect(resultado).toMatch(/constructor\(abc\)/i);
            expect(resultado).toMatch(/this.valor = abc/i);
            expect(resultado).toMatch(/mostrarValor\(\) {/i);
            expect(resultado).toMatch(/console\.log\(this.valor\)/i);
            expect(resultado).toMatch(/let teste = new Teste\(100\)/i);
            expect(resultado).toMatch(/teste.mostrarValor\(\)/i);
        });

        it('para/sustar -> for/break', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'para (var i = 0; i < 5; i = i + 1) {',
                    '    se (i == 3) {',
                    '        sustar;',
                    '    }',
                    '    escreva(i);',
                    '}'
                ],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/for \(/i);
            expect(resultado).toMatch(/if \(/i);
            expect(resultado).toMatch(/\(\i === 3\)/i);
            expect(resultado).toMatch(/break/i);
            expect(resultado).toMatch(/console\.log\(i\)/i);
        });

        it('para/continue -> for/continue', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'para (var i = 0; i < 5; i = i + 1) {',
                    '    se (i == 3) {',
                    '        continua',
                    '    }',
                    '    escreva(i);',
                    '}'
                ],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/for \(/i);
            expect(resultado).toMatch(/if \(i === 3\)/i);
            expect(resultado).toMatch(/continue/i);
            expect(resultado).toMatch(/console\.log\(i\)/i);
        });

        it('para -> for', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'para (var i = 0; i < 5; i = i + 1) {',
                    '    escreva(i);',
                    '}'
                ],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/for \(let i = 0; i < 5; i = i \+ 1\) {/i);
            expect(resultado).toMatch(/console\.log\(i\)/i);
            expect(resultado).toMatch(/}/i);
        });

        it('para -> for i++ / i--', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'para (var i = 0; i < 5; i++) {',
                    '    escreva(i);',
                    '}',
                    'para (var i = 5; i > 0; i--) {',
                    '    escreva(i);',
                    '}'
                ],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/for \(let i = 0; i < 5; i\+\+\) {/i);
            expect(resultado).toMatch(/for \(let i = 5; i > 0; i\-\-\) {/i);
            expect(resultado).toMatch(/console\.log\(i\)/i);
            expect(resultado).toMatch(/}/i);
        });

        it('\'para\' sem parenteses -> for', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'para var i = 0; i < 5; i = i + 1 {',
                    '    escreva(i);',
                    '}'
                ],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/for \(let i = 0; i < 5; i = i \+ 1\) {/i);
            expect(resultado).toMatch(/console\.log\(i\)/i);
            expect(resultado).toMatch(/}/i);
        });

        it('para cada \'em\' - vetor variável', async () => {
            const retornoLexador = lexador.mapear([
                "var v = [1, 2, 3]",
                "para cada elemento em v {",
                "    escreva('Valor: ', elemento)",
                "}",
            ], -1);
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/let v = \[1, 2, 3\]/i);
            expect(resultado).toMatch(/for \(let elemento of v\) {/i);
            expect(resultado).toMatch(/console\.log\(\'Valor: \', elemento\)/i);
            expect(resultado).toMatch(/}/i);
        });

        it('para cada \'em\' - vetor variável', async () => {
            const retornoLexador = lexador.mapear([
                "para cada elemento em [1, 2, 3] {",
                "    escreva('Valor: ', elemento)",
                "}",
            ], -1);
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/for \(let elemento of \[1, 2, 3\]\) {/i);
            expect(resultado).toMatch(/console\.log\(\'Valor: \', elemento\)/i);
            expect(resultado).toMatch(/}/i);
        });

        it('para cada elemento \'de\' - vetor variável', async () => {
            const retornoLexador = lexador.mapear([
                "var v = [1, 2, 3]",
                "para cada elemento de v {",
                "    escreva('Valor: ', elemento)",
                "}",
            ], -1);
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/let v = \[1, 2, 3\]/i);
            expect(resultado).toMatch(/for \(let elemento of v\) {/i);
            expect(resultado).toMatch(/console\.log\(\'Valor: \', elemento\)/i);
            expect(resultado).toMatch(/}/i);
        });

        it('para cada elemento \'de\' - vetor variável', async () => {
            const retornoLexador = lexador.mapear([
                "para cada elemento de [1, 2, 3] {",
                "    escreva('Valor: ', elemento)",
                "}",
            ], -1);
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/for \(let elemento of \[1, 2, 3\]\) {/i);
            expect(resultado).toMatch(/console\.log\(\'Valor: \', elemento\)/i);
            expect(resultado).toMatch(/}/i);
        });



        it('tente - pegue - finalmente -> try - catch - finally', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'tente {',
                    '    1 > "2";',
                    '    escreva("sucesso");',
                    '}',
                    'pegue {',
                    '    escreva("Ocorreu uma exceção.");',
                    '} finalmente {',
                    '    escreva("Ocorrendo exceção ou não, eu sempre executo");',
                    '}',
                ],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/try {/i);
            expect(resultado).toMatch(/1 > \'2\'/i);
            expect(resultado).toMatch(/console\.log\('sucesso'\)/i);
            expect(resultado).toMatch(/console\.log\('Ocorreu uma exceção.'\)/i);
            expect(resultado).toMatch(/console\.log\('Ocorrendo exceção ou não, eu sempre executo'\)/i);
            expect(resultado).toMatch(/}/i);
        });

        it('escolha -> switch/case', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'escolha (2) {',
                    '    caso "1":',
                    '        escreva("correspondente à opção 1");',
                    '        escreva("escreva de novo 1");',
                    '    caso 1:',
                    '    caso 2:',
                    '        escreva("correspondente à opção 2");',
                    '        escreva("escreva de novo 2");',
                    '        escreva("escreva de novo 3");',
                    '    padrao:',
                    '        escreva("Sem opção correspondente");',
                    '}',
                ],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/switch \(2\) /i);
            expect(resultado).toMatch(/case '1':/i);
            expect(resultado).toMatch(/console\.log\('correspondente à opção 1'\)/i);
            expect(resultado).toMatch(/console\.log\('escreva de novo 1'\)/i);
            expect(resultado).toMatch(/case 1:/i);
            expect(resultado).toMatch(/case 2:/i);
            expect(resultado).toMatch(/console\.log\('correspondente à opção 2'\)/i);
            expect(resultado).toMatch(/console\.log\('escreva de novo 2'\)/i);
            expect(resultado).toMatch(/console\.log\('escreva de novo 3'\)/i);
            // expect(resultado).toMatch(/default:'\)/i);
            expect(resultado).toMatch(/console\.log\('Sem opção correspondente'\)/i);
        });

        it('classe com parametros -> class', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'classe Teste {',
                    '    construtor(valor1) {',
                    '        escreva("começou")',
                    '    }',
                    '    testeFuncao(valor2) {',
                    '        escreva("olá");',
                    "        retorna 'teste'",
                    '    }',
                    '}',
                ],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/export class Teste {/i);
            expect(resultado).toMatch(/constructor()/i);
            expect(resultado).toMatch(/console\.log\('começou'\)/i);
            expect(resultado).toMatch(/testeFuncao\(valor2\)/i);
            expect(resultado).toMatch(/console\.log\('olá'\)/i);
            expect(resultado).toMatch(/return 'teste'/i);
        });

        it('classe sem parametros -> class', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'classe Teste {',
                    '    construtor() {',
                    '        escreva("começou")',
                    '    }',
                    '}'
                ],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/export class Teste {/i);
            expect(resultado).toMatch(/constructor()/i);
            expect(resultado).toMatch(/console\.log\('começou'\)/i);
        });

        it('se -> if, código', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'var a = 2',
                    'se (a == 1) {',
                    '    escreva(10)',
                    '}'
                ], -1);

            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/if/i);
            expect(resultado).toMatch(/a === 1/i);
            expect(resultado).toMatch(/console\.log\(10\)/i);
        });

        it('senão -> else, código', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'var a = 5',
                    'se (a == 1) {',
                    '    escreva(10)',
                    '} senão {',
                    '    escreva(20)',
                    '}'
                ],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/if/i);
            expect(resultado).toMatch(/a === 1/i);
            expect(resultado).toMatch(/console\.log\(10\)/i);
            expect(resultado).toMatch(/else/i);
            expect(resultado).toMatch(/console\.log\(20\)/i);
        });

        it('se senão 01 -> if else, código', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'var a = 20',
                    'se (a == 10) {',
                    '    escreva(10)',
                    '} senão se (a == 20) {',
                    '    escreva(20)',
                    '} senão {',
                    "    escreva('Não é 10 e não é 20')",
                    '}',
                ],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/if/i);
            expect(resultado).toMatch(/a === 10/i);
            expect(resultado).toMatch(/console\.log\(10\)/i);
            expect(resultado).toMatch(/else if/i);
            expect(resultado).toMatch(/a === 20/i);
            expect(resultado).toMatch(/console\.log\(20\)/i);
            expect(resultado).toMatch(/else/i);
            expect(resultado).toMatch(/console\.log\('Não é 10 e não é 20'\)/i);
        });

        it('se senão 02 -> if else, código', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'var a = 20',
                    'se (a == 10) {',
                    '    escreva(10)',
                    '} senão se (a == 20) {',
                    '    escreva(20)',
                    '} senão se (a == 30) {',
                    '    escreva(30)',
                    '} senão {',
                    "    escreva('Não é nenhum desses valores: 10, 20, 30')",
                    '}',
                ],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/if/i);
            expect(resultado).toMatch(/a === 10/i);
            expect(resultado).toMatch(/console\.log\(10\)/i);
            expect(resultado).toMatch(/else if/i);
            expect(resultado).toMatch(/a === 20/i);
            expect(resultado).toMatch(/console\.log\(20\)/i);
            expect(resultado).toMatch(/else if/i);
            expect(resultado).toMatch(/a === 30/i);
            expect(resultado).toMatch(/console\.log\(30\)/i);
            expect(resultado).toMatch(/else/i);
            expect(resultado).toMatch(/console\.log\('Não é nenhum desses valores: 10, 20, 30'\)/i);
        });

        it('escreva -> console.log', async () => {
            const codigo = [
                "var texto1 = 'Olá Mundo'",
                'escreva(texto1)'
            ];
            const retornoLexador = lexador.mapear(codigo, -1);
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/let texto1 = 'Olá Mundo'/i);
            expect(resultado).toMatch(/console\.log\(texto1\)/i);
        });

        it('escreva -> console.log com operação lógica', async () => {
            const codigo = ['escreva(1 == 2)'];
            const retornoLexador = lexador.mapear(codigo, -1);
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/console\.log\(1 === 2\)/i);
        });

        it('operadores lógicos', async () => {
            const codigo = [
                'var soma = 1 + 1',
                'var subtracao = 1 - 1',
                'var diferente = 1 != 1',
                'var igual = 1 == 1',
                'var divisao = 1 / 1',
                'var menor = 1 < 1',
                'var maior = 1 > 1',
                'var maiorOuIgual = 1 >= 1',
                'var menorOuIgual = 1 <= 1',
                'var multiplicacao = 1 * 1',
                'var modulo = 1 % 1',
                'var exponenciacao = 1 ** 1',
                'escreva(soma, subtracao, diferente, igual, divisao, menor, maior, maiorOuIgual, menorOuIgual, multiplicacao, modulo, exponenciacao)',
            ];
            const retornoLexador = lexador.mapear(codigo, -1);
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/let soma = 1 \+ 1/i);
            expect(resultado).toMatch(/let subtracao = 1 - 1/i);
            expect(resultado).toMatch(/let diferente = 1 !== 1/i);
            expect(resultado).toMatch(/let igual = 1 === 1/i);
            expect(resultado).toMatch(/let divisao = 1 \/ 1/i);
            expect(resultado).toMatch(/let menor = 1 < 1/i);
            expect(resultado).toMatch(/let maior = 1 > 1/i);
            expect(resultado).toMatch(/let maiorOuIgual = 1 >= 1/i);
            expect(resultado).toMatch(/let menorOuIgual = 1 <= 1/i);
            expect(resultado).toMatch(/let multiplicacao = 1 \* 1/i);
            expect(resultado).toMatch(/let modulo = 1 % 1/i);
            expect(resultado).toMatch(/let exponenciacao = 1 \** 1/i);
            expect(resultado).toMatch(
                /console\.log\(soma, subtracao, diferente, igual, divisao, menor, maior, maiorOuIgual, menorOuIgual, multiplicacao, modulo, exponenciacao\)/i
            );
        });

        it('Soma com incremento', async () => {
            const retornoLexador = lexador.mapear(
                [
                    `var frase = ''`,
                    `frase += "oi"`,
                    `escreva(frase)`
                ],
                -1
            );

            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);

            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/let frase = ''/i);
            expect(resultado).toMatch(/frase \+= 'oi'/i);
            expect(resultado).toMatch(/console\.log\(frase\)/i);
        });

        it('chamada de função com parametros -> function', async () => {
            const codigo = [
                'var a, b, c = 1, 2, 3',
                'funcao minhaFuncao(a, b, c) { }',
                'minhaFuncao(a, b, c)'
            ];
            const retornoLexador = lexador.mapear(codigo, -1);
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/function/i);
            expect(resultado).toMatch(/minhaFuncao/i);
            expect(resultado).toMatch(/minhaFuncao\(a, b, c\)/i);
        });

        it('chamada de função sem parametros -> function', async () => {
            const codigo = [
                'funcao minhaFuncao() { }',
                'minhaFuncao()'
            ];
            const retornoLexador = lexador.mapear(codigo, -1);
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/function/i);
            expect(resultado).toMatch(/minhaFuncao/i);
            expect(resultado).toMatch(/minhaFuncao()/i);
        });

        it('função com retorno nulo -> function', async () => {
            const codigo = ['funcao minhaFuncao() { retorna nulo }'];
            const retornoLexador = lexador.mapear(codigo, -1);
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/function/i);
            expect(resultado).toMatch(/minhaFuncao/i);
            expect(resultado).toMatch(/return null/i);
        });

        it('função com retorno lógico de texto e número -> function', async () => {
            const codigo = ["funcao minhaFuncao() { retorna '1' == 1 }"];
            const retornoLexador = lexador.mapear(codigo, -1);
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/function/i);
            expect(resultado).toMatch(/minhaFuncao/i);
            expect(resultado).toMatch(/return '1' === 1/i);
        });

        it('função com retorno lógico de número -> function', async () => {
            const codigo = ['funcao minhaFuncao() { retorna 1 == 1 }'];
            const retornoLexador = lexador.mapear(codigo, -1);
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/function/i);
            expect(resultado).toMatch(/minhaFuncao/i);
            expect(resultado).toMatch(/return 1 === 1/i);
        });

        it('função com retorno lógico de texto -> function', async () => {
            const codigo = ["funcao minhaFuncao() { retorna '1' == '1' }"];
            const retornoLexador = lexador.mapear(codigo, -1);
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/function/i);
            expect(resultado).toMatch(/minhaFuncao/i);
            expect(resultado).toMatch(/return '1' === '1'/i);
        });

        it('função com retorno número -> function', async () => {
            const codigo = ['funcao minhaFuncao() { retorna 10 }'];
            const retornoLexador = lexador.mapear(codigo, -1);
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/function/i);
            expect(resultado).toMatch(/minhaFuncao/i);
            expect(resultado).toMatch(/return 10/i);
        });

        it('função com retorno texto -> function', async () => {
            const codigo = ["funcao minhaFuncao() { retorna 'Olá Mundo!' }"];
            const retornoLexador = lexador.mapear(codigo, -1);
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/function/i);
            expect(resultado).toMatch(/minhaFuncao/i);
            expect(resultado).toMatch(/return 'Olá Mundo!'/i);
        });

        it('função com retorno -> function', async () => {
            const codigo = ["funcao minhaFuncao() { retorna 'Olá Mundo!' }"];
            const retornoLexador = lexador.mapear(codigo, -1);
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/function/i);
            expect(resultado).toMatch(/minhaFuncao/i);
            expect(resultado).toMatch(/return 'Olá Mundo!'/i);
        });

        it('função -> function - com parametro', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'funcao minhaFuncaoComParametro(teste) {',
                    '    escreva(teste)',
                    '}'
                ],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/function/i);
            expect(resultado).toMatch(/minhaFuncao/i);
            expect(resultado).toMatch(/console\.log\(teste\)/i);
        });

        it('função -> function - sem parametro', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'funcao minhaFuncaoSemParametro() {',
                    "    escreva('teste')",
                    '}'
                ],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/function/i);
            expect(resultado).toMatch(/minhaFuncao/i);
            expect(resultado).toMatch(/console\.log\(\'teste\'\)/i);
        });

        describe('Condicionais', () => {
            it('se -> if, código', async () => {
                const retornoLexador = lexador.mapear(
                    [
                        'var a = 1',
                        'se (a == 1) {',
                        '    escreva(10)',
                        '}'
                    ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
                expect(resultado).toBeTruthy();
                expect(resultado).toMatch(/if/i);
                expect(resultado).toMatch(/a === 1/i);
                expect(resultado).toMatch(/console\.log\(10\)/i);
            });

            it('condicional \'se\' com parenteses -> if com operadores lógicos, código', async () => {
                const retornoLexador = lexador.mapear(
                    [
                        'var a = 1',
                        'se (a == 1 ou a == 2) {',
                        '    escreva(10)',
                        '}',
                        'se (a > 0 e a == 3) {',
                        '    escreva(5)',
                        '}'
                    ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
                expect(resultado).toBeTruthy();
                expect(resultado).toMatch(/if/i);
                expect(resultado).toMatch(/a === 1 || a === 2/i);
                expect(resultado).toMatch(/console\.log\(10\)/i);
                expect(resultado).toMatch(/a === 3 && a > 0/i);
                expect(resultado).toMatch(/console\.log\(5\)/i);
            });

            it('condicional \'se\' sem parenteses -> if com operadores lógicos, código', async () => {
                const retornoLexador = lexador.mapear(
                    [
                        'var a = 3',
                        'se a == 1 ou a == 2 {',
                        '    escreva(10)',
                        '}',
                        'se a > 0 e a == 3 {',
                        '    escreva(5)',
                        '}'
                    ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
                expect(resultado).toBeTruthy();
                expect(resultado).toMatch(/if/i);
                expect(resultado).toMatch(/a === 1 || a === 2/i);
                expect(resultado).toMatch(/console\.log\(10\)/i);
                expect(resultado).toMatch(/a === 3 && a > 0/i);
                expect(resultado).toMatch(/console\.log\(5\)/i);
            });

            it('se ternário', async () => {
                const retornoLexador = lexador.mapear(
                    [
                        'var a = 10',
                        'var resultado = a > 5 ? "maior que cinco" : "cinco ou menor"',
                    ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);

                expect(resultado).toBeTruthy();
                expect(resultado).toMatch(/let a = 10;/i);
                expect(resultado).toMatch(/let resultado = a > 5 \? 'maior que cinco' : 'cinco ou menor';/i);
            });
        });

        it('importar', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'var lodash = importar\(\'lodash\'\)',
                ], -1);
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/let lodash = \'importar\(\) não é suportado por este padrão de JavaScript\'/i);
        });

        it('leia', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'var nome = leia\(\'Digite seu nome:\'\)',
                ], -1);
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/let nome = \'leia\(\) não é suportado por este padrão de JavaScript.\'/i);
        });

        it('Comentários', async () => {
            const retornoLexador = lexador.mapear(
                [
                    '// Isto é um comentário',
                    'escreva("Código após comentário.");'
                ],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toContain('// Isto é um comentário');
        });

        it('Métodos que viram propriedades em JS', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'funcao somarVetor(numeros) {',
                    '    para var i = 1; i < numeros.tamanho(); i++ {',
                    '        numeros[i] = numeros[i - 1] + numeros[i]',
                    '    }',
                    '    escreva(numeros)',
                    '}',
                    'var lista = [3, 1, 2, 10, 1]',
                    'somarVetor(lista)'
                ],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toContain('numeros.length;');
        });

        it('Conversão de texto() para String()', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'var a = 10;',
                    'var b = 4;',
                    'escreva("Valor de A: " + texto(a));',
                    'escreva("Valor de B: " + texto(b));',
                    'var soma = a + b; // Soma os dois valores',
                    'var sub  = a - b; // Subtrai os dois valores',
                    'var mult = a * b; // Multiplica os dois valores',
                    'var div  = a / b; // Divide os dois valores',
                    'escreva("A soma dos números é igual a: " + texto(soma));	    // Exibe o resultado da soma',
                    'escreva("A subtração dos números é igual a: " + texto(sub));	    // Exibe o resultado da subtração',
                    'escreva("A multiplicação dos números é igual a: " + texto(mult));   // Exibe o resultado da multiplicação',
                    'escreva("A divisão dos números é igual a: " + texto(div));          // Exibe o resultado da divisão'
                ],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toContain('let a = 10;');
            expect(resultado).toContain('let b = 4;');
            expect(resultado).toContain('console.log(\'Valor de A: \' + String(a))');
            expect(resultado).toContain('console.log(\'Valor de B: \' + String(b))');
            expect(resultado).toContain('let soma = a + b;');
            expect(resultado).toContain('// Soma os dois valores');
            expect(resultado).toContain('let sub = a - b;');
            expect(resultado).toContain('// Subtrai os dois valores');
            expect(resultado).toContain('let mult = a * b;');
            expect(resultado).toContain('// Multiplica os dois valores');
            expect(resultado).toContain('let div = a / b;');
            expect(resultado).toContain('// Divide os dois valores');
            expect(resultado).toContain('console.log(\'A soma dos números é igual a: \' + String(soma))');
            expect(resultado).toContain('// Exibe o resultado da soma');
            expect(resultado).toContain('console.log(\'A subtração dos números é igual a: \' + String(sub))');
            expect(resultado).toContain('// Exibe o resultado da subtração');
            expect(resultado).toContain('console.log(\'A multiplicação dos números é igual a: \' + String(mult))');
            expect(resultado).toContain('// Exibe o resultado da multiplicação');
            expect(resultado).toContain('console.log(\'A divisão dos números é igual a: \' + String(div))');
            expect(resultado).toContain('// Exibe o resultado da divisão');
        });

        describe('Métodos de vetor', () => {
            it('vetor.inclui() -> array.includes()', async () => {
                const retornoLexador = lexador.mapear(
                    ['var v = [1, 2, 3]', 'v.inclui(2)'],
                    -1
                );
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
                expect(resultado).toBeTruthy();
                expect(resultado).toMatch(/v\.includes\(2\)/i);
            });

            it('vetor.fatiar() -> array.slice()', async () => {
                const retornoLexador = lexador.mapear(
                    ['var v = [1, 2, 3, 4, 5]', 'v.fatiar(1, 3)'],
                    -1
                );
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
                expect(resultado).toBeTruthy();
                expect(resultado).toMatch(/v\.slice\(1, 3\)/i);
            });

            it('vetor.juntar() -> array.join()', async () => {
                const retornoLexador = lexador.mapear(
                    ['var v = [1, 2, 3]', "v.juntar('-')"],
                    -1
                );
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
                expect(resultado).toBeTruthy();
                expect(resultado).toMatch(/v\.join\('-'\)/i);
            });

            it('vetor.somar() -> array.reduce()', async () => {
                const retornoLexador = lexador.mapear(
                    ['var v = [1, 2, 3]', 'v.somar()'],
                    -1
                );
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
                expect(resultado).toBeTruthy();
                expect(resultado).toMatch(/v\.reduce\(/i);
            });

            it('vetor.ordenar() -> array.sort()', async () => {
                const retornoLexador = lexador.mapear(
                    ['var v = [3, 1, 2]', 'v.ordenar()'],
                    -1
                );
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
                expect(resultado).toBeTruthy();
                expect(resultado).toMatch(/v\.sort\(\)/i);
            });

            it('vetor.remover() -> array.splice(indexOf())', async () => {
                const retornoLexador = lexador.mapear(
                    ['var v = [1, 2, 3]', 'v.remover(2)'],
                    -1
                );
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
                expect(resultado).toBeTruthy();
                expect(resultado).toMatch(/v\.splice\(v\.indexOf\(2\), 1\)/i);
            });

            it('vetor.concatenar() -> array.concat()', async () => {
                const retornoLexador = lexador.mapear(
                    ['var v = [1, 2]', 'v.concatenar([3, 4])'],
                    -1
                );
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
                expect(resultado).toBeTruthy();
                expect(resultado).toMatch(/v\.concat\(\[3, 4\]\)/i);
            });

            it('vetor.encaixar() -> array.splice()', async () => {
                const retornoLexador = lexador.mapear(
                    ['var v = [1, 2, 3]', 'v.encaixar(1, 1)'],
                    -1
                );
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
                expect(resultado).toBeTruthy();
                expect(resultado).toMatch(/v\.splice\(1, 1\)/i);
            });

            it('vetor.mapear() com funcao anonima -> array.map() com arrow function', async () => {
                const retornoLexador = lexador.mapear(
                    ['var v = [1, 2, 3]', 'v.mapear(funcao(x) { retorna x * 2 })'],
                    -1
                );
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
                expect(resultado).toBeTruthy();
                expect(resultado).toMatch(/v\.map\(\(x\) => x \* 2\)/i);
            });

            it('vetor.filtrarPor() com funcao anonima -> array.filter() com arrow function', async () => {
                const retornoLexador = lexador.mapear(
                    ['var v = [1, 2, 3]', 'v.filtrarPor(funcao(x) { retorna x > 1 })'],
                    -1
                );
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
                expect(resultado).toBeTruthy();
                expect(resultado).toMatch(/v\.filter\(\(x\) => x > 1\)/i);
            });

            it('vetor.mapear() com referencia de funcao -> array.map() com nome', async () => {
                const retornoLexador = lexador.mapear(
                    ['funcao dobrar(x) { retorna x * 2 }', 'var v = [1, 2, 3]', 'v.mapear(dobrar)'],
                    -1
                );
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
                expect(resultado).toBeTruthy();
                expect(resultado).toMatch(/v\.map\(dobrar\)/i);
            });
        });

        describe('Casos mais complexos', () => {
            it('MergeSort', async () => {
                const retornoLexador = lexador.mapear(
                    [
                        'var vetor1 = [8, 2, 9, 5];',
                        'var a = 0;',
                        'var aux = 0;',
                        'var i = 0;',
                        'escreva ("Vetor: Posição[0]:" + texto(vetor1[0]));',
                        'escreva ("Vetor: Posição[1]:" + texto(vetor1[1]));',
                        'escreva ("Vetor: Posição[2]:" + texto(vetor1[2]));',
                        'escreva ("Vetor: Posição[3]:" + texto(vetor1[3]));',
                        'para (i = 0; i < 3; i = i + 1) {',
                        '    se (vetor1[i] > vetor1[i+1]) {  ',
                        '        escreva ("Vetor " + texto(i));',
                        '        aux = vetor1[i];',
                        '        vetor1[i] = vetor1[i+1];',
                        '        vetor1[i+1] = aux;',
                        '        escreva(vetor1[i]);',
                        '        escreva(vetor1[i+1]);',
                        '    }',
                        '}',
                        'var vetor2 = [vetor1[0], vetor1[1]];',
                        'var vetor3 = [vetor1[2], vetor1[3]];',
                        'var vetor4 = [];',
                        'para (a = 0; a < 4; a = a + 1) {',
                        '    escreva ("vetor1(" + texto(a) + ")");',
                        '    escreva (vetor1[a]);',
                        '}',
                        'para (a = 0; a < 2; a = a + 1) {',
                        '    escreva ("vetor2(" + texto(a) + ")");',
                        '    escreva (vetor2[a]);',
                        '}',
                        'para (a = 0; a < 2; a = a + 1) {',
                        '    escreva ("vetor3(" + texto(a) + ")");',
                        '    escreva (vetor3[a]);',
                        '}',
                        'se (vetor2[0] < vetor3[0] e vetor2[1] < vetor3[1]) {',
                        '    vetor4[0] = vetor2[0];',
                        '    se (vetor3[0] < vetor2[1]) {',
                        '        vetor4[1] = vetor3[0];',
                        '        vetor4[2] = vetor2[1];',
                        '        vetor4[3] = vetor3[1];',
                        '    } senão {',
                        '        vetor4[1] = vetor2[1];',
                        '        vetor4[2] = vetor3[0];',
                        '        vetor4[3] = vetor3[1];',
                        '    }',
                        '}',
                        'para (a = 0; a < 4; a = a + 1) {',
                        '    escreva ("vetor4(" + texto(vetor4[a]) + ")");',
                        '}'
                    ],
                    -1
                );
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
                expect(resultado).toBeTruthy();
                expect(resultado).toContain('let vetor1 = [8, 2, 9, 5];');
                expect(resultado).toContain('let a = 0;');
                expect(resultado).toContain('let aux = 0;');
                expect(resultado).toContain('let i = 0;');
                expect(resultado).toContain('console.log(\'Vetor: Posição[0]:\' + String(vetor1[0]))');
                expect(resultado).toContain('console.log(\'Vetor: Posição[1]:\' + String(vetor1[1]))');
                expect(resultado).toContain('console.log(\'Vetor: Posição[2]:\' + String(vetor1[2]))');
                expect(resultado).toContain('console.log(\'Vetor: Posição[3]:\' + String(vetor1[3]))');
                expect(resultado).toContain('for (i = 0; i < 3; i = i + 1) {');
                expect(resultado).toContain('    if (vetor1[i] > vetor1[i + 1]){');
                expect(resultado).toContain('        console.log(\'Vetor \' + String(i))');
                expect(resultado).toContain('        aux = vetor1[i]');
                expect(resultado).toContain('        vetor1[i] = vetor1[i + 1]');
                expect(resultado).toContain('        vetor1[i + 1] = aux');
                expect(resultado).toContain('        console.log(vetor1[i])');
                expect(resultado).toContain('        console.log(vetor1[i + 1])');
                expect(resultado).toContain('    }');
                expect(resultado).toContain('}');
                expect(resultado).toContain('let vetor2 = [vetor1[0], vetor1[1]];');
                expect(resultado).toContain('let vetor3 = [vetor1[2], vetor1[3]];');
                expect(resultado).toContain('let vetor4 = [];');
                expect(resultado).toContain('for (a = 0; a < 4; a = a + 1) {');
                expect(resultado).toContain('    console.log(\'vetor1(\' + String(a) + \')\')');
                expect(resultado).toContain('    console.log(vetor1[a])');
                expect(resultado).toContain('}');
                expect(resultado).toContain('for (a = 0; a < 2; a = a + 1) {');
                expect(resultado).toContain('    console.log(\'vetor2(\' + String(a) + \')\')');
                expect(resultado).toContain('    console.log(vetor2[a])');
                expect(resultado).toContain('}');
                expect(resultado).toContain('for (a = 0; a < 2; a = a + 1) {');
                expect(resultado).toContain('    console.log(\'vetor3(\' + String(a) + \')\')');
                expect(resultado).toContain('    console.log(vetor3[a])');
                expect(resultado).toContain('}');
                expect(resultado).toContain('if (vetor2[1] < vetor3[1] && vetor2[0] < vetor3[0]){');
                expect(resultado).toContain('    vetor4[0] = vetor2[0]');
                expect(resultado).toContain('    if (vetor3[0] < vetor2[1]){');
                expect(resultado).toContain('        vetor4[1] = vetor3[0]');
                expect(resultado).toContain('        vetor4[2] = vetor2[1]');
                expect(resultado).toContain('        vetor4[3] = vetor3[1]');
                expect(resultado).toContain('    }');
                expect(resultado).toContain('    else {');
                expect(resultado).toContain('        vetor4[1] = vetor2[1]');
                expect(resultado).toContain('        vetor4[2] = vetor3[0]');
                expect(resultado).toContain('        vetor4[3] = vetor3[1]');
                expect(resultado).toContain('    }');
                expect(resultado).toContain('}');
                expect(resultado).toContain('for (a = 0; a < 4; a = a + 1) {');
                expect(resultado).toContain('    console.log(\'vetor4(\' + String(vetor4[a]) + \')\')');
                expect(resultado).toContain('}');
            });

            it('Bhaskara', async () => {
                const retornoLexador = lexador.mapear(
                    [
                        'funcao bhaskara(a,b,c) {',
                        '    // A variável "d" vai simbolizar o Delta.',
                        '    // "a", "b", e "c" irão representar os coeficientes da equação.',
                        '    var d = b ** 2;',
                        '    var f = 4 * a * c; ',
                        '    d = d - f;',
                        '    escreva("O valor de Delta é: " + texto(d));',
                        '    d = d ** 0.5;',
                        '    // Encontrando os valores de X1 e X2.',
                        '    var x1 = -b + d;',
                        '    x1 = x1 / 2 * a;',
                        '    escreva("O valor de X1 é: "+ texto(x1));',
                        '    var x2 = -b-d;',
                        '    x2 = x2 / 2 * a;',
                        '    escreva("O valor de X2 é: "+ texto(x2));',
                        '    // Resultado das substituições de X por X1 e X2 na equação.',
                        '    var r1 = x1 ** 2;',
                        '    r1 = a * r1;',
                        '    r1 = b * x1 + r1;',
                        '    r1 = r1 + c;',
                        '    escreva("Substituindo X1 na equação obtém-se:"+ texto(r1));',
                        '    var r2 = x2 ** 2;',
                        '    r2 = a * r2;',
                        '    r2 = b * x2 + r2;',
                        '    r2 = r2 + c;',
                        '    escreva("Substituindo X2 na equação obtém-se:"+ texto(r2));',
                        '}',
                        '// Insira o valor do coeficiente A:',
                        'var a = 1;',
                        '// Insira o valor do coeficiente B:',
                        'var b = -1;',
                        '// Insira o valor do coeficiente C:',
                        'var c = -30;',
                        'bhaskara(a,b,c);'
                    ],
                    -1
                );
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
                expect(resultado).toBeTruthy();
                expect(resultado).toContain('function bhaskara (a, b, c) {');
                expect(resultado).toContain('    // A variável "d" vai simbolizar o Delta.');
                expect(resultado).toContain('    // "a", "b", e "c" irão representar os coeficientes da equação.');
                expect(resultado).toContain('    let d = b ** 2;');
                expect(resultado).toContain('    let f = 4 * a * c;');
                expect(resultado).toContain('    d = d - f');
                expect(resultado).toContain('    console.log(\'O valor de Delta é: \' + String(d))');
                expect(resultado).toContain('    d = d ** 0.5');
                expect(resultado).toContain('    // Encontrando os valores de X1 e X2.');
                expect(resultado).toContain('    let x1 = -b + d;');
                expect(resultado).toContain('    x1 = x1 / 2 * a');
                expect(resultado).toContain('    console.log(\'O valor de X1 é: \' + String(x1))');
                expect(resultado).toContain('    let x2 = -b - d;');
                expect(resultado).toContain('    x2 = x2 / 2 * a');
                expect(resultado).toContain('    console.log(\'O valor de X2 é: \' + String(x2))');
                expect(resultado).toContain('    // Resultado das substituições de X por X1 e X2 na equação.');
                expect(resultado).toContain('    let r1 = x1 ** 2;');
                expect(resultado).toContain('    r1 = a * r1');
                expect(resultado).toContain('    r1 = b * x1 + r1');
                expect(resultado).toContain('    r1 = r1 + c');
                expect(resultado).toContain('    console.log(\'Substituindo X1 na equação obtém-se:\' + String(r1))');
                expect(resultado).toContain('    let r2 = x2 ** 2;');
                expect(resultado).toContain('    r2 = a * r2');
                expect(resultado).toContain('    r2 = b * x2 + r2');
                expect(resultado).toContain('    r2 = r2 + c');
                expect(resultado).toContain('    console.log(\'Substituindo X2 na equação obtém-se:\' + String(r2))');
                expect(resultado).toContain('}');
            });
        });
    });
});

describe('Tradutor Delégua -> JavaScript (casos adicionais)', () => {
    const traduzir = async (codigo: string[]) => {
        const lexador = new Lexador();
        const avaliadorSintatico = new AvaliadorSintatico();
        const retornoLexador = lexador.mapear(codigo, -1);
        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
        return new TradutorJavaScript().traduzir(retornoAvaliadorSintatico.declaracoes);
    };

    it.each([
        [
            ['funcao f(a, b) { retorna a + b }', 'funcao g(h) { retorna h(1, 2) }', 'escreva(g(f))'],
            ['function f (a, b)', 'return h(1, 2)', 'console.log(g(f))'],
        ],
        [
            ['var f = funcao(a: inteiro, b: texto) { retorna a }', 'escreva(f(1, "a"))'],
            ['let f = function(a, b)', "console.log(f(1, 'a'))"],
        ],
        [
            ['classe A { m() { retorna 1 } }', 'classe B herda A { m() { retorna 2 } }', 'var b = B()'],
            ['export class A', 'export class B extends A', 'let b = new B();'],
        ],
        [
            ['var v = [1, 2]', 'v[0] = 3', 'var d = {"a": 1, 2: "b", verdadeiro: 3}'],
            ['v[0] = 3', "let d = {'a':1,2:'b',true:3,};"],
        ],
        [
            ['para (var i = 0; i < 3; i++) { se i == 1 { continua } se i == 2 { sustar } }'],
            ['for (let i = 0; i < 3; i++)', 'i === 1', 'continue', 'break'],
        ],
        [['enquanto verdadeiro { sustar }', 'fazer { escreva(1) } enquanto falso'], ['while (true)', 'do {', 'while (false)']],
        [['tente { escreva(1) } pegue (erro) { escreva(erro) } finalmente { escreva(2) }'], ['try {', 'catch {', 'finally {']],
        [['escreva(1 == 1, 1 != 2, 2 ** 3)'], ['1 === 1', '1 !== 2', '2 ** 3']],
        [['var a = leia("x")', 'escreva(tipo de a)'], ['typeof a']],
        [
            ['var s = "abc"', 'escreva(s.maiusculo(), s.tamanho())', 'var v = [3, 1]', 'v.adicionar(2)'],
            ['s.toUpperCase()', 's.length', 'v.push(2)'],
        ],
        [['const a, b = 1, 2', 'var p, q = 3, 4'], ['const a = 1;', 'const b = 2;', 'let p = 3;', 'let q = 4;']],
        [['var x = 1', 'x += 1', 'x -= 1', 'x *= 2', 'x /= 2'], ['x += 1', 'x -= 1', 'x *= 2', 'x /= 2']],
        [['escreva(1)', '// comentario', '/* bloco */'], ['// comentario', '/*bloco']],
        [['escreva(verdadeiro e falso)', 'var y = nulo'], ['let y = null;']],
    ])('Traduz %j', async (codigo: string[], esperados: string[]) => {
        const resultado = await traduzir(codigo);
        for (const esperado of esperados) {
            expect(resultado).toContain(esperado);
        }
    });
});

describe('TradutorJavaScript (correções de operadores, métodos e senão se)', () => {
    const traduzir = async (codigo: string[]) => {
        const retornoAvaliadorSintatico = await new AvaliadorSintatico().analisar(new Lexador().mapear(codigo, -1), -1);
        expect(retornoAvaliadorSintatico.erros).toHaveLength(0);
        return await new TradutorJavaScript().traduzir(retornoAvaliadorSintatico.declaracoes);
    };

    it.each([
        [['escreva(1 << 2, 8 >> 1, 5 ^ 1, !verdadeiro, ~1)'], ['console.log(1 << 2, 8 >> 1, 5 ^ 1, !true, ~1)']],
        [
            ['var v = [1, 2, 3]', 'escreva(v.fatiar(0, 1), v.inclui(2), v.inverter(), v.juntar(","), v.somar(), v.tamanho())', 'v.remover(1)', 'v.removerPrimeiro()', 'v.removerUltimo()'],
            ['v.slice(0, 1)', 'v.includes(2)', 'v.toReversed()', "v.join(',')", 'v.length', 'v.splice(v.indexOf(1), 1)', 'v.shift()', 'v.pop()'],
        ],
        [
            ['var v = [1, 2, 3]', 'escreva(v.mapear(funcao(x) { retorna x * 2 }), v.filtrarPor(funcao(x) { retorna x > 1 }), v.concatenar([4]), v.encaixar(0, 1))'],
            ['v.map((x) => x * 2)', 'v.filter((x) => x > 1)', 'v.concat([4])', 'v.splice(0, 1)'],
        ],
        [['var s = "abc"', 'escreva(s.minusculo(), s.dividir(","))'], ['s.toLowerCase()', "s.dividir(',')"]],
        [['var x = 1', 'se x == 1 { escreva(1) } senao se x == 2 { escreva(2) }'], ['if (x === 1){\n    console.log(1)\n}\nelse if (x === 2){\n    console.log(2)\n}\n \n']],
        [['var d = {1: "a", "b": verdadeiro, "c": nulo}'], ["let d = {1:'a','b':true,'c':null,};"]],
        [['var y = tipo de 1'], ['let y = typeof 1;']],
    ])('Traduz %j', async (codigo: string[], esperados: string[]) => {
        const resultado = await traduzir(codigo);
        for (const esperado of esperados) {
            expect(resultado).toContain(esperado);
        }
    });
});

describe('TradutorJavaScript (vetores tipados e classes)', () => {
    const traduzir = async (codigo: string[]) => {
        const retornoAvaliadorSintatico = await new AvaliadorSintatico().analisar(new Lexador().mapear(codigo, -1), -1);
        expect(retornoAvaliadorSintatico.erros).toHaveLength(0);
        return await new TradutorJavaScript().traduzir(retornoAvaliadorSintatico.declaracoes);
    };

    it.each([
        [['var v: inteiro[] = [1, 2, 3]', 'v.adicionar(4)', 'escreva(v.fatiar(0, 1), v.inclui(2), v.inverter(), v.juntar(","), v.ordenar(), v.somar(), v.tamanho())', 'v.removerPrimeiro()', 'v.removerUltimo()', 'escreva(v.mapear(funcao(x: inteiro) { retorna x * 2 }))'], ['v.push(4)', 'v.slice(0, 1)', 'v.includes(2)', 'v.toReversed()', "v.join(',')", 'v.sort()', 'v.length', 'v.map((x) => x * 2)']],
        [['classe A { x: inteiro', 'construtor() { isto.x = 1 }', 'm(): inteiro { retorna isto.x } }', 'var a = A()', 'escreva(a.x, a.m())'], ['export class A', 'constructor() {', 'this.x = 1', 'return this.x', 'let a = new A();', 'console.log(a.x, a.m())']],
    ])('Traduz %j', async (codigo: string[], esperados: string[]) => {
        const resultado = await traduzir(codigo);
        for (const esperado of esperados) {
            expect(resultado).toContain(esperado);
        }
    });
});

describe('TradutorJavaScript - escolha', () => {
    it('Traduz escolha com caso múltiplo e padrão', async () => {
        const retorno = await new AvaliadorSintatico().analisar(new Lexador().mapear(['var x = 2', 'escolha x { caso 1: caso 2: escreva("um ou dois") caso 3: escreva("tres") padrao: escreva("outro") }'], -1), -1);
        expect(retorno.erros).toHaveLength(0);
        expect(await new TradutorJavaScript().traduzir(retorno.declaracoes)).toBe('let x = 2; \nswitch (x) {\n    case 1:\n    case 2:\n            console.log(\'um ou dois\')\n        break\n    case 3:\n            console.log(\'tres\')\n        break\n    default:\n            console.log(\'outro\')\n        break\n}\n \n');
    });
});

describe('Tradutor Delégua -> JavaScript (divisão inteira, resto e atribuição composta)', () => {
    it.each([
        [['var x = -7', 'escreva(x % 2)'], 'function restoDelegua(a, b)', 'console.log(restoDelegua(x, 2))'],
        [['escreva((1 + 2) % (3 - 5))'], 'restoDelegua((1 + 2), (3 - 5))'],
        [['var x = 7', 'escreva(x \\ 2)'], 'Math.floor(x / 2)'],
        [['var x = 7', 'x %= 2 + 1'], 'x = restoDelegua(x, 2 + 1)'],
        [['var x = 7', 'x \\= 2 + 1'], 'x = Math.floor(x / (2 + 1))'],
        [['var x = 7', 'x -= 2 + 3'], 'x -= 2 + 3'],
        [['var v = [7]', 'v[0] += 2'], 'v[0] += 2'],
        [['var v = [7]', 'v[0] %= 2'], 'v[0] = restoDelegua(v[0], 2)'],
    ])('Traduz %j', async (codigo: string[], ...esperados: string[]) => {
        const retorno = await new AvaliadorSintatico().analisar(new Lexador().mapear(codigo, -1), -1);
        expect(retorno.erros).toHaveLength(0);

        const resultado = await new TradutorJavaScript().traduzir(retorno.declaracoes);
        for (const esperado of esperados) {
            expect(resultado).toContain(esperado);
        }
    });

    it('Função auxiliar de resto só aparece quando é usada', async () => {
        const retorno = await new AvaliadorSintatico().analisar(new Lexador().mapear(['escreva(7 % 2)'], -1), -1);
        expect(new TradutorJavaScript().traduzir(retorno.declaracoes)).not.toContain('restoDelegua');
    });

    it('Código traduzido dá os mesmos resultados que o interpretador', async () => {
        const codigo = [
            'var a = -7', 'var b = 2', 'var v = [-7, 5]',
            'escreva(a % b)', 'escreva(a \\ b)', 'escreva(7 % -2)', 'escreva(7 \\ -2)',
            'escreva(-7.5 % 2)', 'escreva((a \\ b) * b + a % b)', 'escreva(a * 3 \\ b)',
            'v[0] %= 2 + 1', 'escreva(v[0])', 'v[1] \\= -3', 'escreva(v[1])',
            'a \\= 1 + 1', 'escreva(a)', 'a %= 3', 'escreva(a)',
        ];
        const analisar = async () =>
            (await new AvaliadorSintatico().analisar(new Lexador().mapear(codigo, -1), -1)).declaracoes;

        const saidasInterpretador: string[] = [];
        const funcaoSaida = (texto: any) => saidasInterpretador.push(String(texto));
        const interpretador = new InterpretadorBase(process.cwd(), false, funcaoSaida, funcaoSaida);
        const retorno = await interpretador.interpretar(await analisar());
        expect(retorno.erros).toHaveLength(0);

        const saidasJavaScript: string[] = [];
        vm.runInNewContext(new TradutorJavaScript().traduzir(await analisar()), {
            console: { log: (valor: any) => saidasJavaScript.push(String(valor)) },
        });

        expect(saidasInterpretador).toHaveLength(11);
        expect(saidasJavaScript).toEqual(saidasInterpretador);
    });
});

describe('TradutorJavaScript - atribuição múltipla (issue #1508)', () => {
    it('traduz atribuição múltipla simultânea', async () => {
        const retornoAvaliadorSintatico = await new AvaliadorSintatico().analisar(
            new Lexador().mapear(["var a, b = 1, 2", "a, b = b, a"], -1),
            -1
        );
        expect(retornoAvaliadorSintatico.erros).toHaveLength(0);

        const resultado = await new TradutorJavaScript().traduzir(retornoAvaliadorSintatico.declaracoes);
        expect(resultado).toContain(";[a, b] = [b, a]");
    });
});
