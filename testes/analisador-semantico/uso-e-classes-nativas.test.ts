import { AnalisadorSemantico } from '../../fontes/analisador-semantico';
import { AvaliadorSintatico } from '../../fontes/avaliador-sintatico';
import { Classe } from '../../fontes/declaracoes';
import { DiagnosticoSeveridade } from '../../fontes/interfaces/erros';
import { Lexador } from '../../fontes/lexador';

describe('Analisador semântico: uso de nomes e classes nativas', () => {
    async function analisar(linhas: string[]) {
        const lexador = new Lexador();
        const avaliadorSintatico = new AvaliadorSintatico();
        const analisadorSemantico = new AnalisadorSemantico();
        const retornoLexador = lexador.mapear(linhas, -1);
        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
        expect(retornoAvaliadorSintatico.erros).toEqual([]);
        return analisadorSemantico.analisar(retornoAvaliadorSintatico.declaracoes);
    }

    function naoUsadas(diagnosticos: any[]): string[] {
        return diagnosticos
            .filter((d) => d.codigoDiagnostico === 'SEMANTICO_VARIAVEL_NAO_UTILIZADA')
            .map((d) => d.mensagem);
    }

    describe('uso de nomes', () => {
        it('conta como uso o valor atribuído a uma propriedade', async () => {
            const { diagnosticos } = await analisar([
                'importar { criarTerminal, terminalPadrao } de "./terminal"',
                'classe Cli {',
                '    terminal: qualquer',
                '    construtor() {',
                '        isto.terminal = criarTerminal()',
                '    }',
                '}',
                'var cli = Cli()',
                'cli.terminal = terminalPadrao()',
            ]);

            expect(naoUsadas(diagnosticos)).toEqual([]);
        });

        it('conta como uso os elementos de vetores e dicionários', async () => {
            const { diagnosticos } = await analisar([
                'var roteiro = "echo"',
                'var chave = "c"',
                'var valor = 1',
                'escreva(["-c", roteiro], {chave: valor})',
            ]);

            expect(naoUsadas(diagnosticos)).toEqual([]);
        });

        it('conta como uso os tipos de parâmetros, retornos e superclasses', async () => {
            const { diagnosticos } = await analisar([
                'importar { Fonte, Resultado, Base } de "./tipos"',
                'funcao resolver(fonte: Fonte, extras: Fonte[]): Resultado {',
                '    retorna fonte',
                '}',
                'classe Derivada herda Base {',
                '}',
                'escreva(resolver)',
            ]);

            expect(naoUsadas(diagnosticos)).toEqual([]);
        });

        it('conta como uso o operando de incremento usado como instrução', async () => {
            const { diagnosticos } = await analisar(['var contador = 0', 'contador++']);

            expect(naoUsadas(diagnosticos)).toEqual([]);
        });

        it('aponta importação não usada com mensagem e código próprios', async () => {
            const { diagnosticos } = await analisar(['importar { triplo } de "./folha"']);

            const diagnostico = diagnosticos.find((d) => d.mensagem?.includes('triplo'));
            expect(diagnostico?.mensagem).toBe("Importação 'triplo' nunca é usada.");
            expect(diagnostico?.codigoDiagnostico).toBe('SEMANTICO_VARIAVEL_NAO_UTILIZADA');
            expect(diagnostico?.severidade).toBe(DiagnosticoSeveridade.AVISO);
        });

        it('mantém o aviso para variável realmente não usada', async () => {
            const { diagnosticos } = await analisar(['var esquecida = 1']);

            expect(naoUsadas(diagnosticos)).toEqual([
                "Variável 'esquecida' foi declarada mas nunca usada.",
            ]);
        });
    });

    describe('classes nativas', () => {
        it('aceita Excecao como superclasse e reconhece seus membros', async () => {
            const { diagnosticos } = await analisar([
                'classe ErroAmbiente herda Excecao {',
                '    construtor(mensagem: texto) {',
                '        super.construtor(mensagem)',
                '    }',
                '    descrever(): texto {',
                '        retorna isto.mensagem',
                '    }',
                '}',
                'var erro: ErroAmbiente = ErroAmbiente("falhou")',
                'escreva(erro.mensagem, erro.paraTexto(), erro.descrever())',
            ]);

            expect(diagnosticos.filter((d) => d.severidade === DiagnosticoSeveridade.ERRO)).toEqual(
                []
            );
        });

        it('mantém os membros nativos quando uma ferramenta registra Excecao vazia', async () => {
            const lexador = new Lexador();
            const retornoAvaliadorSintatico = await new AvaliadorSintatico().analisar(
                lexador.mapear(
                    [
                        'classe ErroAmbiente herda Excecao {',
                        '    construtor(mensagem: texto) {',
                        '        super.construtor(mensagem)',
                        '    }',
                        '}',
                        'var erro: ErroAmbiente = ErroAmbiente("falhou")',
                        'escreva(erro.mensagem, erro.paraTexto())',
                    ],
                    -1
                ),
                -1
            );
            const analisadorSemantico = new AnalisadorSemantico();
            analisadorSemantico.registrarClassesExternas([
                new Classe(
                    { tipo: 'IDENTIFICADOR', lexema: 'Excecao', literal: null, linha: 0, hashArquivo: -1 } as any,
                    [],
                    []
                ),
            ]);

            const { diagnosticos } = await analisadorSemantico.analisar(
                retornoAvaliadorSintatico.declaracoes
            );

            expect(diagnosticos.filter((d) => d.severidade === DiagnosticoSeveridade.ERRO)).toEqual(
                []
            );
        });

        it('não afirma que falta um membro quando a superclasse é desconhecida', async () => {
            const { diagnosticos } = await analisar([
                'importar { BaseDeOutroModulo } de "./base"',
                'classe Derivada herda BaseDeOutroModulo {',
                '}',
                'var objeto: Derivada = Derivada()',
                'escreva(objeto.metodoDaBase())',
            ]);

            expect(diagnosticos.map((d) => d.mensagem)).not.toContainEqual(
                expect.stringContaining('Método não encontrado')
            );
        });

        it('continua apontando membro inexistente quando a hierarquia é conhecida', async () => {
            const { diagnosticos } = await analisar([
                'classe Completa {',
                '    existe(): texto { retorna "sim" }',
                '}',
                'var objeto: Completa = Completa()',
                'escreva(objeto.naoExiste())',
            ]);

            expect(diagnosticos.map((d) => d.mensagem)).toContain(
                "Método não encontrado na classe 'Completa': naoExiste."
            );
        });
    });
});
