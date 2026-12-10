import { AvaliadorSintatico } from '../../fontes/avaliador-sintatico';
import { Lexador } from '../../fontes/lexador';
import { TradutorPython } from '../../fontes/tradutores';

describe('Tradutor Delégua -> Python', () => {
    const tradutor: TradutorPython = new TradutorPython();
    let lexador: Lexador;
    let avaliadorSintatico: AvaliadorSintatico;

    beforeEach(() => {
        lexador = new Lexador();
        avaliadorSintatico = new AvaliadorSintatico();
    });

    it('Olá mundo', async () => {
        const retornoLexador = lexador.mapear(
            ['escreva("Olá mundo")'],
            -1
        );

        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
        const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);

        expect(resultado).toBeTruthy();
        expect(resultado).toMatch(/print\('Olá mundo'\)/i);
    });

    it('número decimal com parte fracionária zero preserva o ponto decimal (resolve #1407)', async () => {
        const retornoLexador = lexador.mapear(['escreva(10.0)'], -1);

        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
        const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);

        expect(resultado).toBeTruthy();
        expect(resultado).toMatch(/print\(10\.0\)/i);
    });

    describe('Tipo real explícito sempre com parte decimal (resolve #1407)', () => {
        it('variável real inicializada com literal inteiro -> 10.0', async () => {
            const retornoLexador = lexador.mapear(['var x: real = 10'], -1);
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);

            expect(resultado).toMatch(/x = 10\.0/i);
        });

        it('variável real inicializada com variável número -> conversão explícita', async () => {
            const retornoLexador = lexador.mapear(['var y = 10', 'var x: real = y'], -1);
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);

            expect(resultado).toMatch(/x = float\(y\)/i);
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

            expect(resultado).toMatch(/return float\(y\)/i);
        });

        it('real(10) converte para float(10.0)', async () => {
            const retornoLexador = lexador.mapear(['escreva(real(10))'], -1);
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);

            expect(resultado).toMatch(/print\(float\(10\.0\)\)/i);
        });

        it('real(y) com y número converte para float(y)', async () => {
            const retornoLexador = lexador.mapear(['var y = 10', 'escreva(real(y))'], -1);
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);

            expect(resultado).toMatch(/print\(float\(y\)\)/i);
        });

        it('tipo `decimal` é sinônimo de `real`: variável decimal inicializada com literal inteiro -> 10.0', async () => {
            const retornoLexador = lexador.mapear(['var x: decimal = 10'], -1);
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);

            expect(resultado).toMatch(/x = 10\.0/i);
        });

        it('tipo `decimal` é sinônimo de `real`: função com retorno tipado decimal e literal inteiro -> 10.0', async () => {
            const retornoLexador = lexador.mapear(
                ['funcao f(): decimal {', '    retorna 10', '}'],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);

            expect(resultado).toMatch(/return 10\.0/i);
        });
    });

    it('Literais com primitivas', async () => {
        const retornoLexador = lexador.mapear(
            ['[1, 2, 3].adicionar(1)'],
            -1
        );

        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
        const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);

        expect(resultado).toBeTruthy();
        expect(resultado).toMatch(/\[1, 2, 3\].append\(1\)/i);
    });

    it('Literais com primitivas', async () => {
        const retornoLexador = lexador.mapear(
            [`escreva({ 'chave 1': 'valor' })`],
            -1
        );

        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
        const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);

        expect(resultado).toBeTruthy();
        expect(resultado).toContain('print({');
        expect(resultado).toContain("'chave 1': 'valor'");
        expect(resultado).toContain('})');
    });

    it('funções nativas de vetor', async () => {
        const retornoLexador = lexador.mapear(
            [
                'var vetor = [1, 2];',
                'vetor.adicionar(3);',
                'vetor.empilhar(4);',
                'vetor.removerUltimo();',
                'vetor.inverter();',
                'vetor.inclui(2)',
                'vetor.ordenar()',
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
        expect(resultado).toMatch(/vetor = \[1, 2\]/i);
        expect(resultado).toMatch(/vetor.append\(3\)/i);
        expect(resultado).toMatch(/vetor.append\(4\)/i);
        expect(resultado).toMatch(/vetor.pop\(\)/i);
        expect(resultado).toMatch(/reversed\(vetor\)/i)
        expect(resultado).toMatch(/2 in vetor/i)
        expect(resultado).toMatch(/vetor.sort\(\)/i)
        expect(resultado).toMatch(/vetor.pop\(0\)/i);

        expect(resultado).toMatch(/nome.upper\(\)/i);
        expect(resultado).toMatch(/nome.lower\(\)/i);
    });

    it('Agrupamento', async () => {
        const retornoLexador = lexador.mapear(
            ['escreva((2 * 3) + (4 ^ 2))'],
            -1
        );

        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

        const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);

        expect(resultado).toBeTruthy();
        expect(resultado).toMatch(/print\(\(2 \* 3\) \+ \(4 \^ 2\)\)/i);
    });

    it('Atribuir', async () => {
        const retornoLexador = lexador.mapear(
            [
                'var a = 1',
                'var b = \'1\'',
                'var c = verdadeiro',
                'var d = falso',
                'var f = nulo',
                'const g = \'olá\'',
                '2 * 2'
            ],
            -1
        );

        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

        const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);

        expect(resultado).toBeTruthy();
        expect(resultado).toMatch(/a = 1/i);
        expect(resultado).toMatch(/b = \'1\'/i);
        expect(resultado).toMatch(/c = True/i);
        expect(resultado).toMatch(/d = False/i);
        expect(resultado).toMatch(/f = None/i);
        expect(resultado).toMatch(/g = \'olá\'/i);
        expect(resultado).toMatch(/2 \* 2/i);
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
        expect(resultado).toMatch(/frase = ''/i);
        expect(resultado).toMatch(/frase \+= 'oi'/i);
        expect(resultado).toMatch(/print\(frase\)/i);
    });

    it('Escreva verdadeiro e falso com operadores lógicos', async () => {
        const retornoLexador = lexador.mapear(
            [
                'escreva(falso)',
                'escreva(verdadeiro)',
                'escreva(verdadeiro == verdadeiro)',
                'escreva(verdadeiro != verdadeiro)',
                'escreva(falso == falso)',
                'escreva(falso != falso)',
                'escreva(verdadeiro e falso)',
                'escreva(verdadeiro ou falso)',
            ],
            -1
        );

        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
        const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);

        expect(resultado).toBeTruthy();
        expect(resultado).toMatch(/print\(False\)/i);
        expect(resultado).toMatch(/print\(True\)/i);
        expect(resultado).toMatch(/print\(True == True\)/i);
        expect(resultado).toMatch(/print\(True != True\)/i);
        expect(resultado).toMatch(/print\(False == False\)/i);
        expect(resultado).toMatch(/print\(False != False\)/i);
        expect(resultado).toMatch(/print\(True and False\)/i);
        expect(resultado).toMatch(/print\(True or False\)/i);
    });

    it('Escreva verdadeiro e falso com operadores lógicos', async () => {
        const retornoLexador = lexador.mapear(
            [
                'funcao olaMundo () {',
                '    escreva(\'Olá Mundo!!!\')',
                '}',
            ],
            -1
        );

        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

        const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);

        expect(resultado).toBeTruthy();
        expect(resultado).toMatch(/def olaMundo\(\):/i);
        expect(resultado).toMatch(/print\(\'Olá Mundo!!!\'\)/i);
    });

    it('Escreva verdadeiro e falso com operadores lógicos', async () => {
        const retornoLexador = lexador.mapear(
            [
                'funcao olaMundo (textoQualquer) {',
                '    escreva(\'Olá Mundo!!!\', textoQualquer)',
                '}',
            ],
            -1
        );

        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

        const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);

        expect(resultado).toBeTruthy();
        expect(resultado).toMatch(/def olaMundo\(textoQualquer\):/i);
        expect(resultado).toMatch(/print\(\'Olá Mundo!!!\', textoQualquer\)/i);
    });

    it('Para Cada \'em\' - vetor variável', async () => {
        const retornoLexador = lexador.mapear([
            "para cada elemento em [1, 2, 3] {",
            "   escreva('Valor: ', elemento)",
            "}",
        ], -1);

        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

        const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
        expect(resultado).toBeTruthy();
        expect(resultado).toMatch(/for elemento in \[1, 2, 3\]:/i);
        expect(resultado).toMatch(/print\(\'Valor: \', elemento\)/i);
    });

    it('função com retorno nulo -> def', async () => {
        const codigo = ['funcao minhaFuncao() { retorna nulo }'];
        const retornoLexador = lexador.mapear(codigo, -1);
        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

        const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
        expect(resultado).toBeTruthy();
        expect(resultado).toMatch(/def minhaFuncao\(\):/i);
        expect(resultado).toMatch(/return None/i);
    });

    it('função com retorno lógico de texto e número -> def', async () => {
        const codigo = ["funcao minhaFuncao() { retorna '1' == 1 }"];
        const retornoLexador = lexador.mapear(codigo, -1);
        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

        const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
        expect(resultado).toBeTruthy();
        expect(resultado).toMatch(/def minhaFuncao\(\):/i);
        expect(resultado).toMatch(/return '1' == 1/i);
    });

    it('função com retorno lógico de número -> def', async () => {
        const codigo = ['funcao minhaFuncao() { retorna 1 == 1 }'];
        const retornoLexador = lexador.mapear(codigo, -1);
        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

        const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
        expect(resultado).toBeTruthy();
        expect(resultado).toMatch(/def minhaFuncao\(\):/i);
        expect(resultado).toMatch(/return 1 == 1/i);
    });

    it('função com retorno lógico de texto -> def', async () => {
        const codigo = ["funcao minhaFuncao() { retorna '1' == '1' }"];
        const retornoLexador = lexador.mapear(codigo, -1);
        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

        const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
        expect(resultado).toBeTruthy();
        expect(resultado).toMatch(/def minhaFuncao\(\):/i);
        expect(resultado).toMatch(/return '1' == '1'/i);
    });

    it('função com retorno número -> def', async () => {
        const codigo = ['funcao minhaFuncao() { retorna 10 }'];
        const retornoLexador = lexador.mapear(codigo, -1);
        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

        const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
        expect(resultado).toBeTruthy();
        expect(resultado).toMatch(/def minhaFuncao\(\):/i);
        expect(resultado).toMatch(/return 10/i);
    });

    it('função com retorno texto -> def', async () => {
        const codigo = ["funcao minhaFuncao() { retorna 'Ola Mundo!!!' }"];
        const retornoLexador = lexador.mapear(codigo, -1);
        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

        const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
        expect(resultado).toBeTruthy();
        expect(resultado).toMatch(/def minhaFuncao\(\):/i);
        expect(resultado).toMatch(/return 'Ola Mundo!!!'/i);
    });

    it('função com retorno -> def', async () => {
        const codigo = ["funcao minhaFuncao() { retorna 'Ola Mundo!!!' }"];
        const retornoLexador = lexador.mapear(codigo, -1);
        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

        const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
        expect(resultado).toBeTruthy();
        expect(resultado).toMatch(/def minhaFuncao\(\):/i);
        expect(resultado).toMatch(/return 'Ola Mundo!!!'/i);
    });

    it('função com retorno -> def', async () => {
        const codigo = ["funcao minhaFuncao() { retorna 'Ola Mundo!!!' }"];
        const retornoLexador = lexador.mapear(codigo, -1);
        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

        const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
        expect(resultado).toBeTruthy();
        expect(resultado).toMatch(/def minhaFuncao\(\):/i);
        expect(resultado).toMatch(/return 'Ola Mundo!!!'/i);
    });

    it('chamada de função -> def', async () => {
        const codigo = [
            "funcao minhaFuncao() { retorna 'Ola Mundo!!!' }",
            "minhaFuncao()",
        ];
        const retornoLexador = lexador.mapear(codigo, -1);
        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

        const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
        expect(resultado).toBeTruthy();
        expect(resultado).toMatch(/def minhaFuncao\(\):/i);
        expect(resultado).toMatch(/return 'Ola Mundo!!!'/i);
        expect(resultado).toMatch(/minhaFuncao\(\)/i);
    });

    it('chamada de função com parametros-> def', async () => {
        const codigo = [
            "funcao minhaFuncao(textoQualquer) { retorna textoQualquer }",
            "minhaFuncao('Olá Mundo!!!')",
        ];
        const retornoLexador = lexador.mapear(codigo, -1);
        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

        const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
        expect(resultado).toBeTruthy();
        expect(resultado).toMatch(/def minhaFuncao\(textoQualquer\):/i);
        expect(resultado).toMatch(/return textoQualquer/i);
        expect(resultado).toMatch(/minhaFuncao\(\'Olá Mundo!!!\'\)/i);
    });

    describe('Condicionais', () => {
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
            expect(resultado).toMatch(/if a \=\= 1:/i);
            expect(resultado).toMatch(/print\(10\)/i);
        });

        it('senão -> else, código', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'var a = 2',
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
            expect(resultado).toMatch(/if a \=\= 1:/i);
            expect(resultado).toMatch(/print\(10\)/i);
            expect(resultado).toMatch(/else:/i);
            expect(resultado).toMatch(/print\(20\)/i);
        });

        it('se senão 01 -> if/else, código', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'var a = 20',
                    'se (a == 10) {',
                    '   escreva(10)',
                    '} senão se (a == 20) {',
                    '   escreva(20)',
                    '} senão {',
                    "   escreva('Não é 10 e não é 20')",
                    '}',
                ],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/if a \=\= 10:/i);
            expect(resultado).toMatch(/print\(10\)/i);
            expect(resultado).toMatch(/elif a \=\= 20:/i);
            expect(resultado).toMatch(/print\(20\)/i);
            expect(resultado).toMatch(/else:/i);
            expect(resultado).toMatch(/print\('Não é 10 e não é 20'\)/i);
        });

        it('se senão 02 -> if/elif/else, código', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'var a = 20',
                    'se (a == 10) {',
                    '   escreva(10)',
                    '} senão se (a == 20) {',
                    '   escreva(20)',
                    '} senão se (a == 30) {',
                    '   escreva(30)',
                    '} senão se (a == \'40\') {',
                    '   escreva(\'40\')',
                    '}',
                    'senão {',
                    "   escreva('Não é nenhum desses valores: 10, 20, 30, 40')",
                    '}',
                ],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/if a \=\= 10:/i);
            expect(resultado).toMatch(/print\(10\)/i);
            expect(resultado).toMatch(/elif a \=\= 20:/i);
            expect(resultado).toMatch(/print\(20\)/i);
            expect(resultado).toMatch(/elif a \=\= 30:/i);
            expect(resultado).toMatch(/print\(30\)/i);
            expect(resultado).toMatch(/elif a \=\= \'40\':/i);
            expect(resultado).toMatch(/print\(\'40\'\)/i);
            expect(resultado).toMatch(/else:/i);
            expect(resultado).toMatch(/print\('Não é nenhum desses valores: 10, 20, 30, 40'\)/i);
        });

        it('se sem chaves -> if, corpo indentado corretamente (issue #1403)', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'funcao fibonacci(n)',
                    '{',
                    '    se n <= 1',
                    '        retorne n',
                    '    retorne fibonacci(n - 2) + fibonacci(n - 1)',
                    '}',
                ],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/if n <= 1:\n {8}return n\n/i);
            expect(resultado).toMatch(/\n {4}return fibonacci\(n - 2\) \+ fibonacci\(n - 1\)/i);
        });

        it('se senão sem chaves -> if/else, corpo indentado corretamente', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'var a = 2',
                    'se (a == 1)',
                    '    escreva(10)',
                    'senão',
                    '    escreva(20)',
                ],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/if a \=\= 1:\n {4}print\(10\)\n/i);
            expect(resultado).toMatch(/else:\n {4}print\(20\)/i);
        });

        it('se ternário -> expressão condicional', async () => {
            const retornoLexador = lexador.mapear(
                [
                    'var a = 10',
                    'var resultado = a == 10 ? 100 : 200',
                    'escreva(resultado)',
                ],
                -1
            );
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);

            expect(resultado).toBeTruthy();
            expect(resultado).toMatch(/resultado = 100 if a \=\= 10 else 200/i);
            expect(resultado).toMatch(/print\(resultado\)/i);
        });
    });

    it('leia -> input', async () => {
        const retornoLexador = lexador.mapear(
            [
                'var nome = leia(\'Digite seu nome: \')',
                'escreva(nome)'
            ],
            -1
        );
        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

        const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
        expect(resultado).toBeTruthy();
        expect(resultado).toMatch(/nome = input\(\'Digite seu nome: \'\)/i);
        expect(resultado).toMatch(/print\(nome\)/i);
    });

    it('isto -> this', async () => {
        const retornoLexador = lexador.mapear(
            [
                'classe Teste {',
                '    construtor(abc) {',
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
        expect(resultado).toMatch(/class Teste:/i);
        expect(resultado).toMatch(/def __init__\(self, abc\):/i);
        expect(resultado).toMatch(/self.valor = abc/i);
        expect(resultado).toMatch(/def mostrarValor\(self\):/i);
        expect(resultado).toMatch(/print\(self.valor\)/i);
        expect(resultado).toMatch(/teste = Teste\(100\)/i);
        expect(resultado).toMatch(/teste.mostrarValor\(\)/i);
    });

    it('Herança de classes', async () => {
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
        expect(resultado).toMatch(/class Animal:/i);
        expect(resultado).toMatch(/def corre\(self\):/i);
        expect(resultado).toMatch(/print\('correndo'\)/i);
        expect(resultado).toMatch(/class Cachorro\(Animal\):/i);
        expect(resultado).toMatch(/pass/i);
        expect(resultado).toMatch(/thor = Cachorro\(\)/i);
        expect(resultado).toMatch(/thor.corre\(\)/i);
    });

    it('método de classe vazio - metodo de classe vazio com \'pass\'', async () => {
        const retornoLexador = lexador.mapear(
            [
                'classe Cachorro {',
                '    corre() {',
                '    }',
                '}',
                'var thor = Cachorro();',
                'thor.corre();',
            ],
            -1
        );
        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

        const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
        expect(resultado).toBeTruthy();
        expect(resultado).toMatch(/class Cachorro:/i);
        expect(resultado).toMatch(/def corre\(self\):/i);
        expect(resultado).toMatch(/pass/i);
        expect(resultado).toMatch(/thor = Cachorro\(\)/i);
        expect(resultado).toMatch(/thor.corre\(\)/i);
    });

    it('Classes (2)', async () => {
        const retornoLexador = lexador.mapear(
            [
                'classe Animal {',
                '    correr() {',
                '        escreva("Correndo Loucamente");',
                '    }',
                '}',
                'classe Cachorro herda Animal {',
                '    latir() {',
                '        escreva("Au Au Au Au");',
                '    }',
                '}',
                'var nomeDoCachorro = Cachorro();',
                'nomeDoCachorro.correr();',
                'nomeDoCachorro.latir();'
            ],
            -1
        );
        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

        const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
        expect(resultado).toBeTruthy();
        expect(resultado).toContain('class Animal:');
        expect(resultado).toContain('    def correr(self):');
        expect(resultado).toContain('        print(\'Correndo Loucamente\')');
        expect(resultado).toContain('class Cachorro(Animal):');
        expect(resultado).toContain('    def latir(self):');
        expect(resultado).toContain('        print(\'Au Au Au Au\')');
        expect(resultado).toContain('nomeDoCachorro = Cachorro()');
        expect(resultado).toContain('nomeDoCachorro.correr()');
        expect(resultado).toContain('nomeDoCachorro.latir()');
    });

    it('tente - pegue - finalmente -> try - except - finally', async () => {
        const retornoLexador = lexador.mapear(
            [
                'tente { ',
                '   1 > "2";',
                '   escreva("sucesso");',
                '}',
                'pegue {',
                '   escreva("Ocorreu uma exceção.");',
                '} finalmente {',
                '   escreva("Ocorrendo exceção ou não, eu sempre executo");',
                '}',
            ],
            -1
        );

        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

        const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
        expect(resultado).toBeTruthy();
        expect(resultado).toMatch(/try:/i);
        expect(resultado).toMatch(/1 > \'2\'/i);
        expect(resultado).toMatch(/print\('sucesso'\)/i);
        expect(resultado).toMatch(/except:/i);
        expect(resultado).toMatch(/print\('Ocorreu uma exceção.'\)/i);
        expect(resultado).toMatch(/finally:/i);
        expect(resultado).toMatch(/print\('Ocorrendo exceção ou não, eu sempre executo'\)/i);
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
        expect(resultado).toContain('# Isto é um comentário');
    });

    it('Bháskara', async () => {
        const retornoLexador = lexador.mapear(
            [
                'funcao bhaskara(a,b,c) {',
                '    var d = b ** 2;',
                '    var f = 4 * a * c;',
                '    d = d - f;',
                '    escreva("O valor de Delta é: " + texto(d));',
                '    d = d ** 0.5;',
                '    var x1 = -b + d;',
                '    x1 = x1 / 2 * a;',
                '    escreva("O valor de X1 é: "+ texto(x1));',
                '    var x2 = -b-d;',
                '    x2 = x2 / 2 * a;',
                '    escreva("O valor de X2 é: "+ texto(x2));',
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
                'var a = 1;',
                'var b = -1;',
                'var c = -30;',
                'bhaskara(a,b,c);',
            ],
            -1
        );

        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

        const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
        expect(resultado).toBeTruthy();
        expect(resultado).toContain('print(\'O valor de Delta é: \' + str(d))');
        expect(resultado).toContain('print(\'O valor de X1 é: \' + str(x1))');
        expect(resultado).toContain('print(\'Substituindo X1 na equação obtém-se:\' + str(r1))');
        expect(resultado).toContain('print(\'Substituindo X2 na equação obtém-se:\' + str(r2))');
    });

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
                '}',
            ],
            -1
        );

        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

        const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
        expect(resultado).toBeTruthy();
        expect(resultado).toContain('vetor1 = [8, 2, 9, 5]');
        expect(resultado).toContain('a = 0');
        expect(resultado).toContain('aux = 0');
        expect(resultado).toContain('i = 0');
        expect(resultado).toContain('print(\'Vetor: Posição[0]:\' + str(vetor1[0]))');
        expect(resultado).toContain('print(\'Vetor: Posição[1]:\' + str(vetor1[1]))');
        expect(resultado).toContain('print(\'Vetor: Posição[2]:\' + str(vetor1[2]))');
        expect(resultado).toContain('print(\'Vetor: Posição[3]:\' + str(vetor1[3]))');
        expect(resultado).toContain('i = 0');
        expect(resultado).toContain('while i < 3:');
        expect(resultado).toContain('    if vetor1[i] > vetor1[i + 1]:');
        expect(resultado).toContain('        print(\'Vetor \' + str(i))');
        expect(resultado).toContain('        aux = vetor1[i]');
        expect(resultado).toContain('        vetor1[i] = vetor1[i + 1]');
        expect(resultado).toContain('        vetor1[i + 1] = aux');
        expect(resultado).toContain('        print(vetor1[i])');
        expect(resultado).toContain('        print(vetor1[i + 1])');
        expect(resultado).toContain('    i = i + 1');
        expect(resultado).toContain('vetor2 = [vetor1[0], vetor1[1]]');
        expect(resultado).toContain('vetor3 = [vetor1[2], vetor1[3]]');
        expect(resultado).toContain('vetor4 = []');
        expect(resultado).toContain('a = 0');
        expect(resultado).toContain('while a < 4:');
        expect(resultado).toContain('    print(\'vetor1(\' + str(a) + \')\')');
        expect(resultado).toContain('    print(vetor1[a])');
        expect(resultado).toContain('    a = a + 1');
        expect(resultado).toContain('a = 0');
        expect(resultado).toContain('while a < 2:');
        expect(resultado).toContain('    print(\'vetor2(\' + str(a) + \')\')');
        expect(resultado).toContain('    print(vetor2[a])');
        expect(resultado).toContain('    a = a + 1');
        expect(resultado).toContain('a = 0');
        expect(resultado).toContain('while a < 2:');
        expect(resultado).toContain('    print(\'vetor3(\' + str(a) + \')\')');
        expect(resultado).toContain('    print(vetor3[a])');
        expect(resultado).toContain('    a = a + 1');
        expect(resultado).toContain('if vetor2[0] < vetor3[0] and vetor2[1] < vetor3[1]:');
        expect(resultado).toContain('    vetor4[0] = vetor2[0]');
        expect(resultado).toContain('    if vetor3[0] < vetor2[1]:');
        expect(resultado).toContain('        vetor4[1] = vetor3[0]');
        expect(resultado).toContain('        vetor4[2] = vetor2[1]');
        expect(resultado).toContain('        vetor4[3] = vetor3[1]');
        expect(resultado).toContain('    else:');
        expect(resultado).toContain('        vetor4[1] = vetor2[1]');
        expect(resultado).toContain('        vetor4[2] = vetor3[0]');
        expect(resultado).toContain('        vetor4[3] = vetor3[1]');
        expect(resultado).toContain('a = 0');
        expect(resultado).toContain('while a < 4:');
        expect(resultado).toContain('    print(\'vetor4(\' + str(vetor4[a]) + \')\')');
        expect(resultado).toContain('    a = a + 1');
    });

    it('Fibonacci', async () => {
        const retornoLexador = lexador.mapear(
            [
                '// Recursão para o cálculo da sequência de Fibonacci',
                'funcao fibonacci(n) {',
                '    se (n == 0) {',
                '        retorna(0);',
                '    }',
                '    se (n == 1) {',
                '        retorna(1);',
                '    }',
                '    var n1 = n-1;',
                '    var n2 = n-2;',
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
            ],
            -1
        );

        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

        const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
        expect(resultado).toBeTruthy();
        expect(resultado).toContain('# Recursão para o cálculo da sequência de Fibonacci');
        expect(resultado).toContain('def fibonacci(n):');
        expect(resultado).toContain('    if n == 0:');
        expect(resultado).toContain('        return 0');
        expect(resultado).toContain('    if n == 1:');
        expect(resultado).toContain('        return 1');
        expect(resultado).toContain('    n1 = n - 1');
        expect(resultado).toContain('    n2 = n - 2');
        expect(resultado).toContain('    f1 = fibonacci(n1)');
        expect(resultado).toContain('    f2 = fibonacci(n2)');
        expect(resultado).toContain('    return f1 + f2');
        expect(resultado).toContain('a = fibonacci(0)');
        expect(resultado).toContain('print(a)');
        expect(resultado).toContain('a = fibonacci(1)');
        expect(resultado).toContain('print(a)');
        expect(resultado).toContain('a = fibonacci(2)');
        expect(resultado).toContain('print(a)');
        expect(resultado).toContain('a = fibonacci(3)');
        expect(resultado).toContain('print(a)');
        expect(resultado).toContain('a = fibonacci(4)');
        expect(resultado).toContain('print(a)');
        expect(resultado).toContain('a = fibonacci(5)');
        expect(resultado).toContain('print(a)');
    });

    it('Perceptron', async () => {
        const retornoLexador = lexador.mapear(
            [
                'var pesoInicial1 = 0.3;',
                'var pesoInicial2 = 0.4;',
                'var entrada1 = 1;',
                'var entrada2 = 1;',
                'var erro = 1;',
                'var resultadoEsperado;',
                'enquanto (erro != 0) {',
                '    se (entrada1 == 1) {',
                '        se (entrada2 == 1) {',
                '            resultadoEsperado = 1;',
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
                '            resultado = 1;',
                '        }',
                '    }',
                '    escreva("resultado: " + texto(resultado));',
                '    erro = resultadoEsperado - resultado;',
                '    escreva("p1: " + texto(pesoInicial1));',
                '    escreva("p2: " + texto(pesoInicial2));',
                '    pesoInicial1 = 0.1 * entrada1 * erro + pesoInicial1;',
                '    pesoInicial2 = 0.1 * entrada2 * erro + pesoInicial2;',
                '    escreva("erro: " + texto(erro));',
                '}'
            ],
            -1
        );

        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

        const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
        expect(resultado).toBeTruthy();
        expect(resultado).toContain('pesoInicial1 = 0.3');
        expect(resultado).toContain('pesoInicial2 = 0.4');
        expect(resultado).toContain('entrada1 = 1');
        expect(resultado).toContain('entrada2 = 1');
        expect(resultado).toContain('erro = 1');
        expect(resultado).toContain('resultadoEsperado = None');
        expect(resultado).toContain('while erro != 0:');
        expect(resultado).toContain('    if entrada1 == 1:');
        expect(resultado).toContain('        if entrada2 == 1:');
        expect(resultado).toContain('            resultadoEsperado = 1');
        expect(resultado).toContain('    else:');
        expect(resultado).toContain('        resultadoEsperado = 0');
        expect(resultado).toContain('    somatoria = pesoInicial1 * entrada1');
        expect(resultado).toContain('    somatoria = pesoInicial2 * entrada2 + somatoria');
        expect(resultado).toContain('    resultado = None');
        expect(resultado).toContain('    if somatoria < 1:');
        expect(resultado).toContain('        resultado = 0');
        expect(resultado).toContain('    else:');
        expect(resultado).toContain('        if somatoria >= 1:');
        expect(resultado).toContain('            resultado = 1');
        expect(resultado).toContain('    print(\'resultado: \' + str(resultado))');
        expect(resultado).toContain('    erro = resultadoEsperado - resultado');
        expect(resultado).toContain('    print(\'p1: \' + str(pesoInicial1))');
        expect(resultado).toContain('    print(\'p2: \' + str(pesoInicial2))');
        expect(resultado).toContain('    pesoInicial1 = 0.1 * entrada1 * erro + pesoInicial1');
        expect(resultado).toContain('    pesoInicial2 = 0.1 * entrada2 * erro + pesoInicial2');
        expect(resultado).toContain('    print(\'erro: \' + str(erro))');
    });

    it('Fila Estática', async () => {
        const retornoLexador = lexador.mapear(
            [
                'var maximoDeElementos = 4;',
                'var indexInicial = 0;',
                'var indexFinal = 0;',
                '// Variavel de controle em iterações',
                'var i = 0;',
                'var filaEstatica = [];',
                'funcao enfileirar (valorEntrada) {',
                '    se (indexFinal == maximoDeElementos) {',
                '        escreva("Fila Cheia");',
                '    } senao {',
                '        filaEstatica[indexFinal] = valorEntrada;',
                '        escreva("Valor inserido com sucesso: " + texto(filaEstatica[indexFinal]));',
                '        indexFinal = indexFinal + 1;',
                '    }',
                '}',
                'função desenfileirar() {',
                '    se (indexInicial == indexFinal) {',
                '        escreva("Fila Vazia");',
                '    } senao {',
                '        para (i = 0; i <= indexFinal; i = i + 1){',
                '            se (i + 1 == indexFinal) {',
                '                indexFinal = indexFinal - 1;',
                '                escreva("Valor retirado com sucesso.");',
                '            } senao {',
                '                filaEstatica[i] = filaEstatica[i+1];',
                '            }',
                '        }',
                '    }',
                '}',
                'função mostrar_fila() {',
                '    se (indexInicial == indexFinal) {',
                '        escreva("Fila Vazia");',
                '    } senao {',
                '        para (var i = 0; i < indexFinal; i = i + 1) {',
                '            escreva("index " + texto(i)); ',
                '            escreva(texto(filaEstatica[i]));',
                '        }',
                '    }',
                '}',
                '// Demonstração de uso das funções:',
                'mostrar_fila();',
                'var valorEntrada = 2;',
                'enfileirar(valorEntrada);',
                'var valorEntrada = 8;',
                'enfileirar(valorEntrada);',
                'var valorEntrada = 23;',
                'enfileirar(valorEntrada);',
                'var valorEntrada = 7;',
                'enfileirar(valorEntrada);',
                'mostrar_fila();',
                'desenfileirar();',
                'mostrar_fila();',
                'var valorEntrada = 24;',
                'enfileirar(valorEntrada);',
                'mostrar_fila();'
            ],
            -1
        );

        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

        const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
        expect(resultado).toBeTruthy();
        expect(resultado).toContain('def enfileirar(valorEntrada):');
        expect(resultado).toContain('    if indexFinal == maximoDeElementos:');
        expect(resultado).toContain('        print(\'Fila Cheia\')');
        expect(resultado).toContain('    else:');
        expect(resultado).toContain('        filaEstatica[indexFinal] = valorEntrada');
        expect(resultado).toContain('        print(\'Valor inserido com sucesso: \' + str(filaEstatica[indexFinal]))');
        expect(resultado).toContain('        indexFinal = indexFinal + 1');
        expect(resultado).toContain('def desenfileirar():');
        expect(resultado).toContain('    if indexInicial == indexFinal:');
        expect(resultado).toContain('        print(\'Fila Vazia\')');
        expect(resultado).toContain('    else:');
        expect(resultado).toContain('        i = 0');
        expect(resultado).toContain('        while i <= indexFinal:');
        expect(resultado).toContain('            if i + 1 == indexFinal:');
        expect(resultado).toContain('                indexFinal = indexFinal - 1');
        expect(resultado).toContain('                print(\'Valor retirado com sucesso.\')');
        expect(resultado).toContain('            else:');
        expect(resultado).toContain('                filaEstatica[i] = filaEstatica[i + 1]');
        expect(resultado).toContain('            i = i + 1');
        expect(resultado).toContain('def mostrar_fila():');
        expect(resultado).toContain('    if indexInicial == indexFinal:');
        expect(resultado).toContain('        print(\'Fila Vazia\')');
        expect(resultado).toContain('    else:');
        expect(resultado).toContain('        i = 0');
        expect(resultado).toContain('        while i < indexFinal:');
        expect(resultado).toContain('            print(\'index \' + str(i))');
        expect(resultado).toContain('            print(str(filaEstatica[i]))');
        expect(resultado).toContain('            i = i + 1');
        expect(resultado).toContain('maximoDeElementos = 4');
        expect(resultado).toContain('indexInicial = 0');
        expect(resultado).toContain('indexFinal = 0');
        expect(resultado).toContain('# Variavel de controle em iterações');
        expect(resultado).toContain('i = 0');
        expect(resultado).toContain('filaEstatica = []');
        expect(resultado).toContain('# Demonstração de uso das funções:');
        expect(resultado).toContain('mostrar_fila()');
        expect(resultado).toContain('valorEntrada = 2');
        expect(resultado).toContain('enfileirar(valorEntrada)');
        expect(resultado).toContain('valorEntrada = 8');
        expect(resultado).toContain('enfileirar(valorEntrada)');
        expect(resultado).toContain('valorEntrada = 23');
        expect(resultado).toContain('enfileirar(valorEntrada)');
        expect(resultado).toContain('valorEntrada = 7');
        expect(resultado).toContain('enfileirar(valorEntrada)');
        expect(resultado).toContain('mostrar_fila()');
        expect(resultado).toContain('desenfileirar()');
        expect(resultado).toContain('mostrar_fila()');
        expect(resultado).toContain('valorEntrada = 24');
        expect(resultado).toContain('enfileirar(valorEntrada)');
        expect(resultado).toContain('mostrar_fila()');
    });

    describe('Funções Anônimas -> Lambda', () => {
        it('Lambda simples com um parâmetro e expressão aritmética', async () => {
            const codigo = [
                'var numeros = [1, 2, 3, 4, 5]',
                'var dobrados = numeros.mapear(funcao(x) { retorna x * 2 })',
                'escreva(dobrados)'
            ];
            const retornoLexador = lexador.mapear(codigo, -1);
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toContain('numeros = [1, 2, 3, 4, 5]');
            expect(resultado).toContain('list(map(lambda x: x * 2, numeros))');
            expect(resultado).toContain('print(dobrados)');
        });

        it('Lambda com múltiplos parâmetros', async () => {
            const codigo = [
                'var numeros = [1, 2, 3]',
                'var resultado = numeros.mapear(funcao(x, indice) { retorna x + indice })',
                'escreva(resultado)'
            ];
            const retornoLexador = lexador.mapear(codigo, -1);
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toContain('lambda x, indice: x + indice');
        });

        it('Lambda sem parâmetros', async () => {
            const codigo = [
                'var vetor = [1, 2, 3]',
                'var constantes = vetor.mapear(funcao() { retorna 42 })',
                'escreva(constantes)'
            ];
            const retornoLexador = lexador.mapear(codigo, -1);
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toContain('lambda : 42');
        });

        it('Lambda com expressão lógica', async () => {
            const codigo = [
                'var numeros = [1, 2, 3, 4, 5]',
                'var pares = numeros.mapear(funcao(n) { retorna n % 2 == 0 })',
                'escreva(pares)'
            ];
            const retornoLexador = lexador.mapear(codigo, -1);
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toContain('lambda n: n % 2 == 0');
        });

        it('Lambda com retorno de texto', async () => {
            const codigo = [
                'var nomes = ["Ana", "João", "Maria"]',
                'var saudacoes = nomes.mapear(funcao(nome) { retorna "Olá, " + nome })',
                'escreva(saudacoes)'
            ];
            const retornoLexador = lexador.mapear(codigo, -1);
            const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

            const resultado = tradutor.traduzir(retornoAvaliadorSintatico.declaracoes);
            expect(resultado).toBeTruthy();
            expect(resultado).toContain("lambda nome: 'Olá, ' + nome");
        });
    });
});

describe('Tradutor Delégua -> Python (casos adicionais)', () => {
    const traduzir = async (codigo: string[]) => {
        const lexador = new Lexador();
        const avaliadorSintatico = new AvaliadorSintatico();
        const retornoLexador = lexador.mapear(codigo, -1);
        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
        return new TradutorPython().traduzir(retornoAvaliadorSintatico.declaracoes);
    };

    it.each([
        [
            ['funcao f(a, b) { retorna a + b }', 'funcao g(h) { retorna h(1, 2) }', 'escreva(g(f))'],
            ['def f(a, b):', 'return h(1, 2)', 'print(g(f))'],
        ],
        [['var f = funcao(a: inteiro, b: texto) { retorna a }'], ['f = lambda a, b: a']],
        [
            ['classe A { m() { retorna 1 } }', 'classe B herda A { m() { retorna 2 } }'],
            ['class A:', 'def m(self):', 'class B(A):'],
        ],
        [['var v = [1, 2]', 'v[0] = 3', 'var d = {"a": 1, verdadeiro: 3}'], ['v[0] = 3', "'a': 1,", 'True: 3,']],
        [['enquanto verdadeiro { sustar }'], ['while True:', 'break']],
        [['para cada x em [1, 2] { escreva(x) }'], ['for x in [1, 2]:']],
        [['tente { escreva(1) } pegue (erro) { escreva(erro) } finalmente { escreva(2) }'], ['try:', 'except:', 'finally:']],
        [['escreva(verdadeiro e falso ou verdadeiro)', 'var y = nulo'], ['True and False or True', 'y = None']],
        [['var a = leia("x")'], ["a = input('x')"]],
        [['escreva("a" + texto(1), real("1.5"))'], ['str(1)', "float('1.5')"]],
        [
            ['var s = "abc"', 'escreva(s.maiusculo(), s.tamanho())', 'var v = [3, 1]', 'v.adicionar(2)'],
            ['s.upper()', 'len(s)', 'v.append(2)'],
        ],
        [['var x = 1', 'x += 1', 'x -= 1', 'x *= 2', 'x /= 2'], ['x += 1', 'x -= 1', 'x *= 2', 'x /= 2']],
        [['escreva(1)', '// comentario', '/* bloco */'], ['# comentario', "'''bloco"]],
        [
            ['se 1 > 2 { escreva(1) } senao se 2 > 1 { escreva(2) } senao { escreva(3) }'],
            ['if 1 > 2:', 'elif 2 > 1:', 'else:'],
        ],
    ])('Traduz %j', async (codigo: string[], esperados: string[]) => {
        const resultado = await traduzir(codigo);
        for (const esperado of esperados) {
            expect(resultado).toContain(esperado);
        }
    });
});

describe('TradutorPython (correções de operadores, métodos e senão se)', () => {
    const traduzir = async (codigo: string[]) => {
        const retornoAvaliadorSintatico = await new AvaliadorSintatico().analisar(new Lexador().mapear(codigo, -1), -1);
        expect(retornoAvaliadorSintatico.erros).toHaveLength(0);
        return await new TradutorPython().traduzir(retornoAvaliadorSintatico.declaracoes);
    };

    it.each([
        [['escreva(1 << 2, 8 >> 1, 5 ^ 1, !verdadeiro, ~1)'], ['print(1 << 2, 8 >> 1, 5 ^ 1, not True, ~1)']],
        [
            ['var v = [1, 2, 3]', 'escreva(v.fatiar(0, 1), v.inclui(2), v.inverter(), v.juntar(","), v.somar(), v.tamanho())', 'v.remover(1)', 'v.removerPrimeiro()', 'v.removerUltimo()'],
            ['v[0:1]', '2 in v', 'reversed(v)', "','.join(v)", 'sum(v)', 'len(v)', 'del v[1]', 'v.pop(0)', 'v.pop()'],
        ],
        [['var v = [1, 2, 3]', 'escreva(v.mapear(funcao(x) { retorna x * 2 }))'], ['list(map(lambda x: x * 2, v))']],
        [['var s = "abc"', 'escreva(s.minusculo(), s.dividir(","))'], ['s.lower()', "s.dividir(',')"]],
        [['var x = 1', 'se x == 1 { escreva(1) } senao se x == 2 { escreva(2) }'], ['if x == 1:\n    print(1)\nelif x == 2:\n    print(2)\n \n']],
        [['var d = {1: "a", "b": verdadeiro, "c": nulo}'], ["1: 'a',", "'b': True,", "'c': None,"]],
    ])('Traduz %j', async (codigo: string[], esperados: string[]) => {
        const resultado = await traduzir(codigo);
        for (const esperado of esperados) {
            expect(resultado).toContain(esperado);
        }
    });
});

describe('TradutorPython (vetores tipados e classes)', () => {
    const traduzir = async (codigo: string[]) => {
        const retornoAvaliadorSintatico = await new AvaliadorSintatico().analisar(new Lexador().mapear(codigo, -1), -1);
        expect(retornoAvaliadorSintatico.erros).toHaveLength(0);
        return await new TradutorPython().traduzir(retornoAvaliadorSintatico.declaracoes);
    };

    it.each([
        [['var v: inteiro[] = [1, 2, 3]', 'v.adicionar(4)', 'escreva(v.fatiar(0, 1), v.inclui(2), v.inverter(), v.juntar(","), v.ordenar(), v.somar(), v.tamanho())', 'v.removerPrimeiro()', 'v.removerUltimo()', 'escreva(v.mapear(funcao(x: inteiro) { retorna x * 2 }))'], ['v.append(4)', 'v[0:1]', '2 in v', 'reversed(v)', "','.join(v)", 'v.sort()', 'sum(v)', 'len(v)', 'list(map(lambda x: x * 2, v))']],
        [['classe A { x: inteiro', 'construtor() { isto.x = 1 }', 'm(): inteiro { retorna isto.x } }', 'var a = A()', 'escreva(a.x, a.m())'], ['class A:', 'def __init__(self):', 'self.x = 1', 'return self.x']],
    ])('Traduz %j', async (codigo: string[], esperados: string[]) => {
        const resultado = await traduzir(codigo);
        for (const esperado of esperados) {
            expect(resultado).toContain(esperado);
        }
    });
});

describe('TradutorPython - escolha', () => {
    it('Traduz escolha com caso múltiplo e padrão', async () => {
        const retorno = await new AvaliadorSintatico().analisar(new Lexador().mapear(['var x = 2', 'escolha x { caso 1: caso 2: escreva("um ou dois") caso 3: escreva("tres") padrao: escreva("outro") }'], -1), -1);
        expect(retorno.erros).toHaveLength(0);
        expect(await new TradutorPython().traduzir(retorno.declaracoes)).toBe('x = 2 \nmatch x:\n    case 1 | 2:\n        print(\'um ou dois\')\n    \n    case 3:\n        print(\'tres\')\n    \n    case _:\n        print(\'outro\')\n    \n \n');
    });
});

describe('Tradutor Delégua -> Python (divisão inteira, resto e atribuição composta)', () => {
    it.each([
        [['var x = 7', 'escreva(x \\ 2)'], 'x // 2'],
        [['var x = 7', 'x \\= 2'], 'x //= 2'],
        [['var v = [7]', 'v[0] += 2'], 'v[0] += 2'],
    ])('Traduz %j', async (codigo: string[], ...esperados: string[]) => {
        const retorno = await new AvaliadorSintatico().analisar(new Lexador().mapear(codigo, -1), -1);
        expect(retorno.erros).toHaveLength(0);

        const resultado = await new TradutorPython().traduzir(retorno.declaracoes);
        for (const esperado of esperados) {
            expect(resultado).toContain(esperado);
        }
    });
});

describe('TradutorPython - atribuição múltipla (issue #1508)', () => {
    it('traduz atribuição múltipla simultânea', async () => {
        const retornoAvaliadorSintatico = await new AvaliadorSintatico().analisar(
            new Lexador().mapear(["var a, b = 1, 2", "a, b = b, a"], -1),
            -1
        );
        expect(retornoAvaliadorSintatico.erros).toHaveLength(0);

        const resultado = await new TradutorPython().traduzir(retornoAvaliadorSintatico.declaracoes);
        expect(resultado).toContain("a, b = b, a");
    });
});
