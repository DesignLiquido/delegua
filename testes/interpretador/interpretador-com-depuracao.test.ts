import { AvaliadorSintatico } from "../../fontes/avaliador-sintatico";
import { Interpretador } from "../../fontes/interpretador";
import { InterpretadorComDepuracao } from "../../fontes/interpretador/depuracao";
import { Lexador } from "../../fontes/lexador";

describe('Interpretador com Depuração', () => {
    let lexador: Lexador;
    let avaliadorSintatico: AvaliadorSintatico;
    let interpretador: InterpretadorComDepuracao;

    let _saidas: string[] = [];
    const funcaoSaida = (texto: string) => {
        _saidas.push(texto);
    }

    describe('interpretar()', () => {
        beforeEach(() => {
            lexador = new Lexador();
            avaliadorSintatico = new AvaliadorSintatico();
        });

        describe('Sem pontos de parada', () => {
            let execucaoFinalizada: boolean = false;

            beforeEach(() => {
                _saidas = [];
                interpretador = new InterpretadorComDepuracao(
                    process.cwd(),
                    funcaoSaida,
                    funcaoSaida
                );

                execucaoFinalizada = false;
                interpretador.finalizacaoDaExecucao = () => {
                    execucaoFinalizada = true;
                }
            });

            it('Trivial', async () => {
                const retornoLexador = lexador.mapear([
                    "const a = 1",
                    "constante b = \"b\"",
                    "fixo c = 3",
                    "escreva(a, a, a)"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);
                await interpretador.instrucaoContinuarInterpretacao();

                expect(interpretador.pontoDeParadaAtivo).toBe(false);
                expect(execucaoFinalizada).toBe(true);
            });
        });

        describe('Com pontos de parada', () => {
            let execucaoFinalizada: boolean = false;

            beforeEach(() => {
                _saidas = [];
                interpretador = new InterpretadorComDepuracao(
                    process.cwd(),
                    funcaoSaida,
                    funcaoSaida
                );

                execucaoFinalizada = false;
                interpretador.finalizacaoDaExecucao = () => {
                    execucaoFinalizada = true;
                }
            });

            it('Ponto de parada na linha 2', async () => {
                const retornoLexador = lexador.mapear([
                    "const a = 1",
                    "constante b = \"b\"",
                    "fixo c = 3",
                    "escreva(a, a, a)"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                interpretador.pontosParada = [{
                    hashArquivo: -1,
                    linha: 2,
                }];

                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);
                await interpretador.instrucaoContinuarInterpretacao();

                expect(interpretador.pontoDeParadaAtivo).toBe(true);
                expect(execucaoFinalizada).toBe(false);
            });
        });

        describe('Issue 677', () => {
            let execucaoFinalizada: boolean = false;

            beforeEach(() => {
                interpretador = new InterpretadorComDepuracao(
                    process.cwd(),
                    console.log,
                    process.stdout.write.bind(process.stdout)
                );

                execucaoFinalizada = false;
                interpretador.finalizacaoDaExecucao = () => {
                    execucaoFinalizada = true;
                }
            });

            it('Problema na inicialização', async () => {
                const retornoLexador = lexador.mapear([
                    "var numeros = []",
                    "funcao adicionarNumeros(numero, quantidadeDeVezes) {",
                    "    para (var i = 0; i < quantidadeDeVezes; i = i + 1) {",
                    "        numeros.adicionar(numero)",
                    "    }",
                    "}",
                    "adicionarNumeros(10, 5)",
                    "adicionarNumeros(2, 5)",
                    "// adicionarNumeros(0, 5)",
                    "// adicionarNumeros(14, 5)",
                    "// adicionarNumeros(15, 5)",
                    "// adicionarNumeros(20, 5)",
                    "escreva(numeros)",
                    "escreva(numeros.ordenar())",
                    "escreva(numeros.filtrarPor)",
                ], -1);

                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);
                await interpretador.instrucaoContinuarInterpretacao();

                expect(execucaoFinalizada).toBe(true);
            });
        });

        describe('Passo com pontos de parada', () => {
            let execucaoFinalizada: boolean = false;
            let pontoParadaAtivado: boolean = false;

            beforeEach(() => {
                _saidas = [];
                interpretador = new InterpretadorComDepuracao(
                    process.cwd(),
                    funcaoSaida,
                    funcaoSaida
                );

                execucaoFinalizada = false;
                pontoParadaAtivado = false;

                interpretador.finalizacaoDaExecucao = () => {
                    execucaoFinalizada = true;
                };

                interpretador.avisoPontoParadaAtivado = () => {
                    pontoParadaAtivado = true;
                };
            });

            it('Deve executar linha com ponto de parada ao pressionar F10', async () => {
                const retornoLexador = lexador.mapear([
                    "var a = 1",
                    "var b = 2",
                    "var c = 3",
                    "escreva(a, b, c)"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                // Ponto de parada na linha 2
                interpretador.pontosParada = [{
                    hashArquivo: -1,
                    linha: 2,
                }];

                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);

                // Executa até o ponto de parada
                await interpretador.instrucaoContinuarInterpretacao();

                // Deve estar parado na linha 2
                expect(interpretador.pontoDeParadaAtivo).toBe(true);
                expect(interpretador.linhaDeclaracaoAtual).toBe(2);

                // Pressiona F10 (comando de passo)
                pontoParadaAtivado = false;
                await interpretador.instrucaoPasso();

                // A linha 2 deve ter sido executada (var b = 2)
                const escopoAtual = interpretador.pilhaEscoposExecucao.topoDaPilha();
                const valorB = escopoAtual.espacoMemoria.valores['b'];
                expect(valorB.valor).toBe(2);

                // Deve ter avançado para a linha 3
                expect(escopoAtual.declaracaoAtual).toBe(2); // índice 2 = linha 3
            });

            it('Deve parar no próximo ponto de parada após comando de passo', async () => {
                const retornoLexador = lexador.mapear([
                    "var a = 1",
                    "var b = 2",
                    "var c = 3",
                    "escreva(a, b, c)"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                // Pontos de parada nas linhas 2 e 3
                interpretador.pontosParada = [
                    { hashArquivo: -1, linha: 2 },
                    { hashArquivo: -1, linha: 3 }
                ];

                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);

                // Executa até o primeiro ponto de parada (linha 2)
                await interpretador.instrucaoContinuarInterpretacao();
                expect(interpretador.pontoDeParadaAtivo).toBe(true);
                expect(interpretador.linhaDeclaracaoAtual).toBe(2);

                // Pressiona F10 (comando de passo)
                pontoParadaAtivado = false;
                await interpretador.instrucaoPasso();

                // A linha 2 deve ter sido executada
                const escopoAtual = interpretador.pilhaEscoposExecucao.topoDaPilha();
                const valorB = escopoAtual.espacoMemoria.valores['b'];
                expect(valorB.valor).toBe(2);

                // Deve ter parado no próximo ponto de parada (linha 3)
                expect(interpretador.pontoDeParadaAtivo).toBe(true);
                expect(pontoParadaAtivado).toBe(true);
                expect(interpretador.linhaDeclaracaoAtual).toBe(3);

                // A linha 3 ainda NÃO deve ter sido executada
                expect(escopoAtual.espacoMemoria.valores['c']).toBeUndefined();
            });

            it('Deve continuar normalmente se não houver ponto de parada na próxima linha', async () => {
                const retornoLexador = lexador.mapear([
                    "var a = 1",
                    "var b = 2",
                    "var c = 3",
                    "escreva(a, b, c)"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                // Ponto de parada apenas na linha 2
                interpretador.pontosParada = [{
                    hashArquivo: -1,
                    linha: 2,
                }];

                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);

                // Executa até o ponto de parada
                await interpretador.instrucaoContinuarInterpretacao();
                expect(interpretador.pontoDeParadaAtivo).toBe(true);

                // Pressiona F10 (comando de passo)
                pontoParadaAtivado = false;
                await interpretador.instrucaoPasso();

                // Deve ter executado a linha 2 e avançado para linha 3
                const escopoAtual = interpretador.pilhaEscoposExecucao.topoDaPilha();
                expect(escopoAtual.espacoMemoria.valores['b'].valor).toBe(2);
                expect(escopoAtual.declaracaoAtual).toBe(2);

                // NÃO deve ter ativado ponto de parada (linha 3 não tem ponto de parada)
                expect(interpretador.pontoDeParadaAtivo).toBe(false);
                expect(pontoParadaAtivado).toBe(false);
            });

            it('Deve avançar para próxima linha após comando de passo em bloco condicional', async () => {
                const retornoLexador = lexador.mapear([
                    "var a = 2",
                    "se (a == 1) {",
                    "  escreva('correspondente 1')",
                    "} senao se (a == 2) {",
                    "  escreva('correspondente 2')",
                    "} senao {",
                    "  escreva('sem valor correspondente')",
                    "}",
                    "escreva('Fim')"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);

                // Primeiro passo: executa var a = 2
                await interpretador.instrucaoPasso();

                // Segundo passo: executa se (a == 1) e entra no bloco correspondente (senao se)
                await interpretador.instrucaoPasso();

                // Terceiro passo: executa escreva('correspondente 2')
                await interpretador.instrucaoPasso();

                // Quarto passo: deve sair do bloco se e avançar para escreva('Fim')
                // NÃO deve voltar ao início do bloco se
                await interpretador.instrucaoPasso();
                expect(_saidas).toContain('Fim');

                // Verifica que não executou 'correspondente 1' ou 'sem valor correspondente'
                expect(_saidas).not.toContain('correspondente 1');
                expect(_saidas).not.toContain('sem valor correspondente');
            });
        });

        describe('adentrarEscopo()', () => {
            let execucaoFinalizada: boolean = false;
            let pontoParadaAtivado: boolean = false;

            beforeEach(() => {
                _saidas = [];
                interpretador = new InterpretadorComDepuracao(
                    process.cwd(),
                    funcaoSaida,
                    funcaoSaida
                );

                execucaoFinalizada = false;
                pontoParadaAtivado = false;

                interpretador.finalizacaoDaExecucao = () => {
                    execucaoFinalizada = true;
                };

                interpretador.avisoPontoParadaAtivado = () => {
                    pontoParadaAtivado = true;
                };
            });

            it('Deve entrar em uma função quando há chamada', async () => {
                const retornoLexador = lexador.mapear([
                    "funcao somar(a, b) {",
                    "    retorna a + b",
                    "}",
                    "var resultado = somar(5, 3)",
                    "escreva(resultado)"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);

                // Captura o número de escopos inicial
                const escoposInicial = interpretador.pilhaEscoposExecucao.elementos();

                // Primeiro passo: pula a declaração da função
                await interpretador.instrucaoPasso();

                // Segundo passo: adentrar na chamada de função somar()
                await interpretador.adentrarEscopo();

                // Deve ter entrado no escopo da função (um escopo a mais que o inicial)
                expect(interpretador.pilhaEscoposExecucao.elementos()).toBe(escoposInicial + 1);
                expect(interpretador.pontoDeParadaAtivo).toBe(true);
                expect(pontoParadaAtivado).toBe(true);

                // O escopo da função deve estar no topo da pilha
                const escopoFuncao = interpretador.pilhaEscoposExecucao.topoDaPilha();
                expect(escopoFuncao.tipo).toBe('funcao');
                expect(escopoFuncao.declaracaoAtual).toBe(0); // Primeira linha da função
            });

            it('Deve comportar-se como Passo quando não há chamada de função', async () => {
                const retornoLexador = lexador.mapear([
                    "var a = 1",
                    "var b = 2",
                    "var c = a + b",
                    "escreva(c)"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);

                // Captura o número de escopos inicial
                const escoposInicial = interpretador.pilhaEscoposExecucao.elementos();

                // Adentrar escopo na primeira linha (sem função)
                await interpretador.adentrarEscopo();

                // Não deve ter criado novo escopo
                expect(interpretador.pilhaEscoposExecucao.elementos()).toBe(escoposInicial);
                expect(interpretador.pontoDeParadaAtivo).toBe(true);

                // Deve ter avançado para a próxima instrução
                const escopoAtual = interpretador.pilhaEscoposExecucao.topoDaPilha();
                expect(escopoAtual.declaracaoAtual).toBe(1);
            });

            it('Deve entrar na primeira função em expressões complexas', async () => {
                const retornoLexador = lexador.mapear([
                    "funcao dobrar(x) {",
                    "    retorna x * 2",
                    "}",
                    "funcao triplicar(x) {",
                    "    retorna x * 3",
                    "}",
                    "var resultado = dobrar(5) + triplicar(10)",
                    "escreva(resultado)"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);

                // Pula as declarações das funções
                await interpretador.instrucaoPasso(); // funcao dobrar
                await interpretador.instrucaoPasso(); // funcao triplicar

                // Captura o número de escopos antes de adentrar
                const escoposAntes = interpretador.pilhaEscoposExecucao.elementos();

                // Adentrar na linha com dobrar(5) + triplicar(10)
                await interpretador.adentrarEscopo();

                // Deve ter entrado na primeira função (dobrar)
                expect(interpretador.pilhaEscoposExecucao.elementos()).toBe(escoposAntes + 1);
                const escopoFuncao = interpretador.pilhaEscoposExecucao.topoDaPilha();
                expect(escopoFuncao.tipo).toBe('funcao');
            });

            it('Deve respeitar pontos de parada dentro da função', async () => {
                const retornoLexador = lexador.mapear([
                    "funcao calcular(x) {",
                    "    var resultado = x * 2",
                    "    escreva('Alguma coisa')",
                    "    retorna resultado",
                    "}",
                    "var valor = calcular(10)"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                // Ponto de parada na linha 3 (dentro da função)
                interpretador.pontosParada = [{
                    hashArquivo: -1,
                    linha: 3,
                }];

                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);

                // Captura o número de escopos inicial
                const escoposInicial = interpretador.pilhaEscoposExecucao.elementos();

                // Pula a declaração da função
                await interpretador.instrucaoPasso();

                // Adentrar na chamada de função
                await interpretador.adentrarEscopo();

                // Deve ter entrado na função
                const escoposAposAdentrar = interpretador.pilhaEscoposExecucao.elementos();
                expect(escoposAposAdentrar).toBe(escoposInicial + 1);

                // Continua a execução até encontrar o ponto de parada
                await interpretador.instrucaoContinuarInterpretacao();

                // Deve ter parado no ponto de parada
                expect(interpretador.pontoDeParadaAtivo).toBe(true);
                expect(interpretador.pilhaEscoposExecucao.elementos()).toBe(escoposAposAdentrar);
            });

            it('Deve funcionar com funções aninhadas', async () => {
                const retornoLexador = lexador.mapear([
                    "funcao externa(x) {",
                    "    funcao interna(y) {",
                    "        retorna y + 1",
                    "    }",
                    "    retorna interna(x) * 2",
                    "}",
                    "var resultado = externa(5)"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);

                // Pula a declaração da função externa
                await interpretador.instrucaoPasso();

                // Captura escopos antes de adentrar externa
                const escoposAntesExterna = interpretador.pilhaEscoposExecucao.elementos();

                // Adentrar na chamada de externa()
                await interpretador.adentrarEscopo();

                // Deve ter entrado na função externa
                const escoposDentroExterna = interpretador.pilhaEscoposExecucao.elementos();
                expect(escoposDentroExterna).toBe(escoposAntesExterna + 1);
                let escopoAtual = interpretador.pilhaEscoposExecucao.topoDaPilha();
                expect(escopoAtual.tipo).toBe('funcao');

                // Pula a declaração da função interna
                await interpretador.instrucaoPasso();

                // Adentrar na chamada de interna()
                await interpretador.adentrarEscopo();

                // Deve ter entrado na função interna (mais um escopo)
                expect(interpretador.pilhaEscoposExecucao.elementos()).toBe(escoposDentroExterna + 1);
                escopoAtual = interpretador.pilhaEscoposExecucao.topoDaPilha();
                expect(escopoAtual.tipo).toBe('funcao');
            });

            it('Deve manter cache de resoluções ao retornar da função', async () => {
                const retornoLexador = lexador.mapear([
                    "funcao obterNumero() {",
                    "    retorna 42",
                    "}",
                    "var x = obterNumero()",
                    "escreva(x)"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);

                // Captura escopos inicial
                const escoposInicial = interpretador.pilhaEscoposExecucao.elementos();

                // Pula a declaração da função
                await interpretador.instrucaoPasso();

                // Adentrar na chamada de função
                await interpretador.adentrarEscopo();

                // Executar o retorno da função
                await interpretador.instrucaoPasso();

                // Verifica que o escopo da função foi removido (voltou ao inicial)
                expect(interpretador.pilhaEscoposExecucao.elementos()).toBe(escoposInicial);

                // O cache deve conter a resolução da chamada
                const escopoAtual = interpretador.pilhaEscoposExecucao.topoDaPilha();
                expect(Object.keys(escopoAtual.espacoMemoria.resolucoesChamadas).length).toBeGreaterThan(0);
            });

            it('Deve finalizar execução quando não há mais instruções', async () => {
                const retornoLexador = lexador.mapear([
                    "funcao simples() {",
                    "    retorna 1",
                    "}",
                    "simples()"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);

                // Pula declaração da função
                await interpretador.instrucaoPasso();

                // Adentrar na chamada
                await interpretador.adentrarEscopo();

                // Executar o retorno e finalizar execução (requer 2 passos)
                await interpretador.instrucaoPasso();
                await interpretador.instrucaoPasso();

                // Não há mais instruções, deve finalizar
                expect(execucaoFinalizada).toBe(true);
            });
        });

        describe('Tente-Pegue-Finalmente', () => {
            let execucaoFinalizada: boolean = false;

            beforeEach(() => {
                _saidas = [];
                interpretador = new InterpretadorComDepuracao(
                    process.cwd(),
                    funcaoSaida,
                    funcaoSaida
                );

                execucaoFinalizada = false;
                interpretador.finalizacaoDaExecucao = () => {
                    execucaoFinalizada = true;
                };
            });

            it('Deve executar blocos na ordem correta: tente, finalmente', async () => {
                const retornoLexador = lexador.mapear([
                    "tente {",
                    "    escreva(\"sucesso\")",
                    "} pegue {",
                    "    escreva(\"pegue\")",
                    "} finalmente {",
                    "    escreva(\"pronto\")",
                    "}"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);
                await interpretador.instrucaoContinuarInterpretacao();

                expect(execucaoFinalizada).toBe(true);
                expect(_saidas.length).toBe(2);
                expect(_saidas[0]).toBe("sucesso");
                expect(_saidas[1]).toBe("pronto");
            });

            it('Deve executar blocos na ordem correta com erro: tente, pegue, finalmente', async () => {
                const retornoLexador = lexador.mapear([
                    "tente {",
                    "    escreva(\"tentando\")",
                    "    falhar \"falhando de propósito\"",
                    "} pegue (erro) {",
                    "    escreva(\"peguei um erro: \", erro)",
                    "} finalmente {",
                    "    escreva(\"pronto\")",
                    "}"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);
                await interpretador.instrucaoContinuarInterpretacao();

                expect(execucaoFinalizada).toBe(true);
                expect(_saidas.length).toBe(3);
                expect(_saidas[0]).toBe("tentando");
                expect(_saidas[1]).toBe("peguei um erro:  falhando de propósito");
                expect(_saidas[2]).toBe("pronto");
            });

            it('Deve executar apenas tente e finalmente quando não há erro', async () => {
                const retornoLexador = lexador.mapear([
                    "tente {",
                    "    escreva(\"sem erro\")",
                    "} pegue (erro) {",
                    "    escreva(\"não deveria executar\")",
                    "} finalmente {",
                    "    escreva(\"sempre executa\")",
                    "}"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);
                await interpretador.instrucaoContinuarInterpretacao();

                expect(execucaoFinalizada).toBe(true);
                expect(_saidas.length).toBe(2);
                expect(_saidas[0]).toBe("sem erro");
                expect(_saidas[1]).toBe("sempre executa");
            });
        });

        describe('Comando de Pausa', () => {
            let execucaoFinalizada: boolean = false;

            beforeEach(() => {
                _saidas = [];
                interpretador = new InterpretadorComDepuracao(
                    process.cwd(),
                    funcaoSaida,
                    funcaoSaida
                );

                execucaoFinalizada = false;
                interpretador.finalizacaoDaExecucao = () => {
                    execucaoFinalizada = true;
                };
            });

            it('Deve interromper laço enquanto com o comando de pausar', async () => {
                const retornoLexador = lexador.mapear([
                    "escreva('iniciando')",
                    "enquanto (verdadeiro) {",
                    "    var i = 1",
                    "}"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);

                // Inicia a execução sem aguardar
                const promessaExecucao = interpretador.instrucaoContinuarInterpretacao();

                // Aguarda tempo suficiente para o laço rodar ao menos 1000 iterações (um cederControle)
                await new Promise<void>(resolve => setTimeout(resolve, 100));

                // Simula o botão de pausa do depurador
                interpretador.comando = 'pausar';

                // A execução deve terminar com o laço interrompido
                await promessaExecucao;

                // Verifica que o código antes do laço foi executado
                expect(_saidas).toContain('iniciando');
                // Verifica que o comando de pausa foi o responsável pela interrupção
                expect(interpretador.comando).toBe('pausar');
            }, 10000);

            it('Deve interromper laço para com o comando de pausar', async () => {
                const retornoLexador = lexador.mapear([
                    "escreva('iniciando')",
                    "para (var j = 0; j < 10000000; j = j + 1) {",
                    "    var i = 1",
                    "}"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);

                const promessaExecucao = interpretador.instrucaoContinuarInterpretacao();

                await new Promise<void>(resolve => setTimeout(resolve, 100));

                interpretador.comando = 'pausar';

                await promessaExecucao;

                // O laço foi interrompido antes das 10 milhões de iterações
                expect(_saidas).toContain('iniciando');
                expect(interpretador.comando).toBe('pausar');
            }, 10000);

            it('Deve interromper laço fazer...enquanto com o comando de pausar', async () => {
                const retornoLexador = lexador.mapear([
                    "escreva('iniciando')",
                    "fazer {",
                    "    var i = 1",
                    "} enquanto (verdadeiro)"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);

                const promessaExecucao = interpretador.instrucaoContinuarInterpretacao();

                await new Promise<void>(resolve => setTimeout(resolve, 100));

                interpretador.comando = 'pausar';

                await promessaExecucao;

                expect(_saidas).toContain('iniciando');
                expect(interpretador.comando).toBe('pausar');
            }, 10000);
        });

        describe('Classes e Construtores', () => {
            let execucaoFinalizada: boolean = false;

            beforeEach(() => {
                _saidas = [];
                interpretador = new InterpretadorComDepuracao(
                    process.cwd(),
                    funcaoSaida,
                    funcaoSaida
                );

                execucaoFinalizada = false;
                interpretador.finalizacaoDaExecucao = () => {
                    execucaoFinalizada = true;
                };
            });

            it('Deve executar construtor de classe vazio', async () => {
                const retornoLexador = lexador.mapear([
                    "classe Teste {",
                    "  construtor() {",
                    "    var x = 1",
                    "  }",
                    "}",
                    "var teste = Teste()"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);

                await interpretador.instrucaoContinuarInterpretacao();

                expect(execucaoFinalizada).toBe(true);
            });

            it('Deve executar construtor de classe com isto', async () => {
                const retornoLexador = lexador.mapear([
                    "classe Teste {",
                    "  construtor() {",
                    "    escreva(isto)",
                    "  }",
                    "}",
                    "var teste = Teste()"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);

                await interpretador.instrucaoContinuarInterpretacao();

                expect(execucaoFinalizada).toBe(true);
                expect(_saidas.length).toBeGreaterThan(0);
            });

            it('Deve executar herança de classe com métodos', async () => {
                const retornoLexador = lexador.mapear([
                    "classe Animal {",
                    "  corre() {",
                    "    escreva(\"correndo\")",
                    "  }",
                    "}",
                    "classe Cachorro herda Animal {",
                    "  latir() {",
                    "    escreva(\"Au Au Au Au\")",
                    "  }",
                    "}",
                    "var thor = Cachorro()",
                    "thor.corre()",
                    "thor.latir()"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);

                await interpretador.instrucaoContinuarInterpretacao();

                expect(execucaoFinalizada).toBe(true);
                expect(_saidas.length).toBe(2);
                expect(_saidas[0]).toBe("correndo");
                expect(_saidas[1]).toBe("Au Au Au Au");
            });
        });

        describe('Operações binárias em modo depuração', () => {
            let execucaoFinalizada: boolean = false;

            beforeEach(() => {
                _saidas = [];
                interpretador = new InterpretadorComDepuracao(
                    process.cwd(),
                    funcaoSaida,
                    funcaoSaida
                );

                execucaoFinalizada = false;
                interpretador.finalizacaoDaExecucao = () => {
                    execucaoFinalizada = true;
                };
            });

            it('Deve executar adição de números', async () => {
                const retornoLexador = lexador.mapear([
                    "var a = 3 + 4",
                    "escreva(a)"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);
                await interpretador.instrucaoContinuarInterpretacao();
                expect(execucaoFinalizada).toBe(true);
                expect(_saidas[0]).toBe('7');
            });

            it('Deve executar subtração de números', async () => {
                const retornoLexador = lexador.mapear([
                    "var a = 10 - 3",
                    "escreva(a)"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);
                await interpretador.instrucaoContinuarInterpretacao();
                expect(execucaoFinalizada).toBe(true);
                expect(_saidas[0]).toBe('7');
            });

            it('Deve executar multiplicação de números', async () => {
                const retornoLexador = lexador.mapear([
                    "var a = 3 * 4",
                    "escreva(a)"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);
                await interpretador.instrucaoContinuarInterpretacao();
                expect(execucaoFinalizada).toBe(true);
                expect(_saidas[0]).toBe('12');
            });

            it('Deve executar divisão de números', async () => {
                const retornoLexador = lexador.mapear([
                    "var a = 10 / 2",
                    "escreva(a)"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);
                await interpretador.instrucaoContinuarInterpretacao();
                expect(execucaoFinalizada).toBe(true);
                expect(_saidas[0]).toBe('5');
            });

            it('Deve executar divisão inteira', async () => {
                const retornoLexador = lexador.mapear([
                    "var a = 7 \\ 2",
                    "escreva(a)"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);
                await interpretador.instrucaoContinuarInterpretacao();
                expect(execucaoFinalizada).toBe(true);
                expect(_saidas[0]).toBe('3');
            });

            it('Deve executar módulo', async () => {
                const retornoLexador = lexador.mapear([
                    "var a = 10 % 3",
                    "escreva(a)"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);
                await interpretador.instrucaoContinuarInterpretacao();
                expect(execucaoFinalizada).toBe(true);
                expect(_saidas[0]).toBe('1');
            });

            it.each([
                ['-7 \\ 2', '-4'],
                ['-7 % 2', '1'],
                ['7 % -2', '-1'],
                ['longo(-7) \\ longo(2)', '-4'],
                ['longo(-7) % longo(2)', '1'],
                // `longo` acima de 2^53 não perde precisão.
                ['longo(9007199254740992) + longo(1)', '9007199254740993'],
                ['longo(9007199254740992) * longo(3) - longo(1)', '27021597764222975'],
                ['longo(3) ** longo(40)', '12157665459056928801'],
                ['0x20000000000001 % 2', '1'],
                ['0x20000000000001 & 1', '1'],
                ['longo(1) << longo(40)', '1099511627776'],
                // Coleções e lógicos.
                ['[1] + [2]', '[1, 2]'],
                ['verdadeiro & falso', 'falso'],
            ])('Deve operar como o interpretador sem depuração: %s', async (expressao: string, esperado: string) => {
                const retornoLexador = lexador.mapear([`escreva(${expressao})`], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);
                await interpretador.instrucaoContinuarInterpretacao();
                expect(execucaoFinalizada).toBe(true);
                expect(_saidas).toEqual([esperado]);
            });

            it('Deve executar comparação maior', async () => {
                const retornoLexador = lexador.mapear([
                    "var a = 5 > 3",
                    "escreva(a)"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);
                await interpretador.instrucaoContinuarInterpretacao();
                expect(execucaoFinalizada).toBe(true);
                expect(_saidas[0]).toBe('verdadeiro');
            });

            it('Deve executar comparação maior ou igual', async () => {
                const retornoLexador = lexador.mapear([
                    "var a = 5 >= 5",
                    "escreva(a)"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);
                await interpretador.instrucaoContinuarInterpretacao();
                expect(execucaoFinalizada).toBe(true);
                expect(_saidas[0]).toBe('verdadeiro');
            });

            it('Deve executar comparação menor', async () => {
                const retornoLexador = lexador.mapear([
                    "var a = 3 < 5",
                    "escreva(a)"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);
                await interpretador.instrucaoContinuarInterpretacao();
                expect(execucaoFinalizada).toBe(true);
                expect(_saidas[0]).toBe('verdadeiro');
            });

            it('Deve executar comparação menor ou igual', async () => {
                const retornoLexador = lexador.mapear([
                    "var a = 3 <= 3",
                    "escreva(a)"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);
                await interpretador.instrucaoContinuarInterpretacao();
                expect(execucaoFinalizada).toBe(true);
                expect(_saidas[0]).toBe('verdadeiro');
            });

            it('Deve executar comparação de igualdade', async () => {
                const retornoLexador = lexador.mapear([
                    "var a = 3 == 3",
                    "escreva(a)"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);
                await interpretador.instrucaoContinuarInterpretacao();
                expect(execucaoFinalizada).toBe(true);
                expect(_saidas[0]).toBe('verdadeiro');
            });

            it('Deve executar comparação de diferença', async () => {
                const retornoLexador = lexador.mapear([
                    "var a = 3 != 4",
                    "escreva(a)"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);
                await interpretador.instrucaoContinuarInterpretacao();
                expect(execucaoFinalizada).toBe(true);
                expect(_saidas[0]).toBe('verdadeiro');
            });

            it('Deve executar exponenciação', async () => {
                const retornoLexador = lexador.mapear([
                    "var a = 2 ** 8",
                    "escreva(a)"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);
                await interpretador.instrucaoContinuarInterpretacao();
                expect(execucaoFinalizada).toBe(true);
                expect(_saidas[0]).toBe('256');
            });

            it('Deve executar concatenação de vetores', async () => {
                const retornoLexador = lexador.mapear([
                    "var a = [1, 2] + [3, 4]",
                    "escreva(tamanho(a))"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);
                await interpretador.instrucaoContinuarInterpretacao();
                expect(execucaoFinalizada).toBe(true);
                expect(_saidas[0]).toBe('4');
            });
        });

        describe('Laços de repetição em modo depuração', () => {
            let execucaoFinalizada: boolean = false;

            beforeEach(() => {
                _saidas = [];
                interpretador = new InterpretadorComDepuracao(
                    process.cwd(),
                    funcaoSaida,
                    funcaoSaida
                );

                execucaoFinalizada = false;
                interpretador.finalizacaoDaExecucao = () => {
                    execucaoFinalizada = true;
                };
            });

            it('Deve executar laço para com passo', async () => {
                const retornoLexador = lexador.mapear([
                    "para (var i = 0; i < 3; i = i + 1) {",
                    "    escreva(i)",
                    "}"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);
                await interpretador.instrucaoContinuarInterpretacao();
                expect(execucaoFinalizada).toBe(true);
                expect(_saidas).toContain('0');
                expect(_saidas).toContain('1');
                expect(_saidas).toContain('2');
            });

            it('Deve executar laço enquanto', async () => {
                const retornoLexador = lexador.mapear([
                    "var i = 0",
                    "enquanto (i < 3) {",
                    "    escreva(i)",
                    "    i = i + 1",
                    "}"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);
                await interpretador.instrucaoContinuarInterpretacao();
                expect(execucaoFinalizada).toBe(true);
                expect(_saidas).toContain('0');
            });

            it('Deve executar laço fazer...enquanto', async () => {
                const retornoLexador = lexador.mapear([
                    "var i = 0",
                    "fazer {",
                    "    escreva(i)",
                    "    i = i + 1",
                    "} enquanto (i < 3)"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);
                await interpretador.instrucaoContinuarInterpretacao();
                expect(execucaoFinalizada).toBe(true);
                expect(_saidas).toContain('0');
            });

            it('Deve executar laço com sustar', async () => {
                const retornoLexador = lexador.mapear([
                    "para (var i = 0; i < 10; i = i + 1) {",
                    "    se (i == 2) { sustar }",
                    "    escreva(i)",
                    "}"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);
                await interpretador.instrucaoContinuarInterpretacao();
                expect(execucaoFinalizada).toBe(true);
                // O laço é interrompido no i == 2, portanto 9 não deve aparecer
                expect(_saidas).not.toContain('9');
            });

            it('Deve executar laço enquanto com sustar', async () => {
                const retornoLexador = lexador.mapear([
                    "var i = 0",
                    "enquanto (i < 10) {",
                    "    se (i == 2) { sustar }",
                    "    escreva(i)",
                    "    i = i + 1",
                    "}"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);
                await interpretador.instrucaoContinuarInterpretacao();
                expect(execucaoFinalizada).toBe(true);
            });

            it('Deve executar laço para com continuar', async () => {
                const retornoLexador = lexador.mapear([
                    "para (var i = 0; i < 5; i = i + 1) {",
                    "    se (i == 2) { continuar }",
                    "    escreva(i)",
                    "}"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);
                await interpretador.instrucaoContinuarInterpretacao();
                expect(execucaoFinalizada).toBe(true);
                // Deve conter 0 e 1 (executados antes do continuar)
                expect(_saidas).toContain('0');
                expect(_saidas).toContain('1');
            });

            it('Deve executar laço enquanto com continuar', async () => {
                const retornoLexador = lexador.mapear([
                    "var i = 0",
                    "enquanto (i < 5) {",
                    "    i = i + 1",
                    "    se (i == 2) { continuar }",
                    "    escreva(i)",
                    "}"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);
                await interpretador.instrucaoContinuarInterpretacao();
                expect(execucaoFinalizada).toBe(true);
            });
        });

        describe('obterVariavel()', () => {
            let execucaoFinalizada: boolean = false;

            beforeEach(() => {
                _saidas = [];
                interpretador = new InterpretadorComDepuracao(
                    process.cwd(),
                    funcaoSaida,
                    funcaoSaida
                );

                execucaoFinalizada = false;
                interpretador.finalizacaoDaExecucao = () => {
                    execucaoFinalizada = true;
                };
            });

            it('Deve obter valor de variável no escopo atual quando há ponto de parada', async () => {
                const retornoLexador = lexador.mapear([
                    "var x = 42",
                    "var y = x + 1",
                    "escreva(y)"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                interpretador.pontosParada = [{
                    hashArquivo: -1,
                    linha: 2,
                }];

                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);
                await interpretador.instrucaoContinuarInterpretacao();

                expect(interpretador.pontoDeParadaAtivo).toBe(true);

                const varX = interpretador.obterVariavel('x');
                expect(varX).toBeDefined();
                expect(varX.valor).toBe(42);
            });
        });

        describe('Passo com operações binárias envolvendo chamadas de função', () => {
            let execucaoFinalizada: boolean = false;
            let pontoParadaAtivado: boolean = false;

            beforeEach(() => {
                _saidas = [];
                interpretador = new InterpretadorComDepuracao(
                    process.cwd(),
                    funcaoSaida,
                    funcaoSaida
                );

                execucaoFinalizada = false;
                pontoParadaAtivado = false;

                interpretador.finalizacaoDaExecucao = () => {
                    execucaoFinalizada = true;
                };

                interpretador.avisoPontoParadaAtivado = () => {
                    pontoParadaAtivado = true;
                };
            });

            it('Deve executar expressão binária com chamadas de função em modo passo a passo', async () => {
                const retornoLexador = lexador.mapear([
                    "funcao dobrar(x) {",
                    "    retorna x * 2",
                    "}",
                    "var resultado = dobrar(3) + dobrar(4)",
                    "escreva(resultado)"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);

                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);
                await interpretador.instrucaoContinuarInterpretacao();

                expect(execucaoFinalizada).toBe(true);
                expect(_saidas[0]).toBe('14');
            });
        });

        describe('Comparação de textos em modo depuração', () => {
            let execucaoFinalizada: boolean = false;

            beforeEach(() => {
                _saidas = [];
                interpretador = new InterpretadorComDepuracao(
                    process.cwd(),
                    funcaoSaida,
                    funcaoSaida
                );

                execucaoFinalizada = false;
                interpretador.finalizacaoDaExecucao = () => {
                    execucaoFinalizada = true;
                };
            });

            it('Deve comparar textos com maior', async () => {
                const retornoLexador = lexador.mapear([
                    "var a = 'b' > 'a'",
                    "escreva(a)"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);
                await interpretador.instrucaoContinuarInterpretacao();
                expect(execucaoFinalizada).toBe(true);
                expect(_saidas[0]).toBe('verdadeiro');
            });

            it('Deve comparar textos com menor', async () => {
                const retornoLexador = lexador.mapear([
                    "var a = 'a' < 'b'",
                    "escreva(a)"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);
                await interpretador.instrucaoContinuarInterpretacao();
                expect(execucaoFinalizada).toBe(true);
                expect(_saidas[0]).toBe('verdadeiro');
            });

            it('Deve concatenar textos com adição', async () => {
                const retornoLexador = lexador.mapear([
                    "var a = 'Olá' + ' ' + 'mundo'",
                    "escreva(a)"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);
                await interpretador.instrucaoContinuarInterpretacao();
                expect(execucaoFinalizada).toBe(true);
                expect(_saidas[0]).toBe('Olá mundo');
            });

            it('Deve repetir texto com multiplicação', async () => {
                const retornoLexador = lexador.mapear([
                    "var a = 'ab' * 3",
                    "escreva(a)"
                ], -1);
                const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(retornoLexador, -1);
                interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);
                await interpretador.instrucaoContinuarInterpretacao();
                expect(execucaoFinalizada).toBe(true);
                expect(_saidas[0]).toBe('ababab');
            });
        });
    });
});

describe('Interpretador com Depuração - execução completa de construções', () => {
    const executar = async (codigo: string[], pontosParada: number[] = []) => {
        const saidas: string[] = [];
        const funcaoSaida = (texto: string) => saidas.push(texto);
        const lexador = new Lexador();
        const avaliadorSintatico = new AvaliadorSintatico();
        const interpretador = new InterpretadorComDepuracao(process.cwd(), funcaoSaida, funcaoSaida);
        let execucaoFinalizada = false;
        interpretador.finalizacaoDaExecucao = () => {
            execucaoFinalizada = true;
        };
        const retornoAvaliadorSintatico = await avaliadorSintatico.analisar(lexador.mapear(codigo, -1), -1);
        expect(retornoAvaliadorSintatico.erros).toHaveLength(0);
        interpretador.pontosParada = pontosParada.map((linha) => ({ hashArquivo: -1, linha }));
        interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);
        await interpretador.instrucaoContinuarInterpretacao();
        let paradas = 0;
        while (interpretador.pontoDeParadaAtivo && paradas < 20) {
            paradas++;
            interpretador.pontoDeParadaAtivo = false;
            await interpretador.instrucaoContinuarInterpretacao();
        }
        return { saidas, execucaoFinalizada, paradas };
    };

    it.each([
        [['escreva(5 & 3, 5 ^ 3, 5 | 3, 1 << 2, 8 >> 1)'], ['1 6 7 4 4']],
        [['escreva("ab" * 2, 2 * "ab", 2 * 3)'], ['abab abab 6']],
        [['escreva("a" + 1, 1 + 2)'], ['a1 3']],
        [['var i = 0', 'enquanto i < 2 { i = i + 1 }', 'escreva(i)'], ['2']],
        [['var i = 0', 'fazer { i = i + 1 } enquanto i < 3', 'escreva(i)'], ['3']],
        [['para (var i = 0; i < 2; i++) { escreva(i) }'], ['0', '1']],
        [['tente { escreva(1) } pegue { escreva(2) } finalmente { escreva(3) }'], ['1', '3']],
        [['funcao f() { tente { retorna 1 } finalmente { escreva("f") } }', 'escreva(f())'], ['f', '1']],
        [['funcao f() {', 'var x = 1', 'tente { retorna x } finalmente { x = 2 }', '}', 'escreva(f())'], ['1']],
        [['funcao f() { tente { falhar "e" } pegue { retorna 2 } finalmente { escreva("f") } }', 'escreva(f())'], ['f', '2']],
        [['funcao f() { tente { falhar "e" } finalmente { retorna 3 } }', 'escreva(f())'], ['3']],
        [['funcao f() { tente { retorna 1 } finalmente { retorna 4 } }', 'escreva(f())'], ['4']],
        [['para (var i = 0; i < 3; i++) { tente { sustar } finalmente { escreva(i) } }'], ['0']],
        [['tente { escreva(1) } pegue { escreva(2) } senão { escreva(3) } finalmente { escreva(4) }'], ['1', '3', '4']],
        [['tente { falhar "e" } pegue { escreva(2) } senão { escreva(3) } finalmente { escreva(4) }'], ['2', '4']],
        [['tente { tente { escreva(1) } pegue { escreva(2) } senão { falhar "s" } } pegue (erro) { escreva(erro.mensagem) }'], ['1', 's']],
        [['funcao f() { tente { retorna 1 } pegue { escreva(2) } senão { escreva(3) } }', 'escreva(f())'], ['1']],
        [['funcao f() { tente { escreva(1) } pegue { escreva(2) } senão { retorna 5 } finalmente { escreva(4) } }', 'escreva(f())'], ['1', '4', '5']],
        [['funcao f(a) { retorna a * 2 }', 'escreva(f(3))'], ['6']],
        [['funcao f(g) { retorna g(2) }', 'funcao h(x) { retorna x + 1 }', 'escreva(f(h))'], ['3']],
    ])('Executa %j', async (codigo: string[], saidasEsperadas: string[]) => {
        const { saidas, execucaoFinalizada } = await executar(codigo);
        expect(execucaoFinalizada).toBe(true);
        expect(saidas).toEqual(saidasEsperadas);
    });

    it.each([
        [['var i = 0', 'enquanto i < 2 {', '    i = i + 1', '}', 'escreva(i)'], [3], ['2']],
    ])('Pontos de parada dentro de blocos em %j', async (codigo: string[], pontos: number[], saidasEsperadas: string[]) => {
        const { saidas, paradas } = await executar(codigo, pontos);
        expect(paradas).toBeGreaterThan(0);
        expect(saidas).toEqual(saidasEsperadas);
    });
});

describe('Interpretador com Depuração - métodos auxiliares', () => {
    const analisar = async (codigo: string[]) => {
        const retornoAvaliadorSintatico = await new AvaliadorSintatico().analisar(new Lexador().mapear(codigo, -1), -1);
        expect(retornoAvaliadorSintatico.erros).toHaveLength(0);
        return retornoAvaliadorSintatico.declaracoes;
    };

    it('interpretar() executa todas as declarações', async () => {
        const saidas: string[] = [];
        const interpretador = new InterpretadorComDepuracao(process.cwd(), (t: string) => saidas.push(t), () => {});
        const retorno = await interpretador.interpretar(await analisar(['var a = 2', 'escreva(a * 3)']));
        expect(retorno.erros).toHaveLength(0);
        expect(saidas).toEqual(['6']);
    });

    it('avaliarArgumentosEscreva() com atribuição e objeto com paraTexto', async () => {
        const interpretador = new InterpretadorComDepuracao(process.cwd(), () => {}, () => {});
        interpretador.finalizacaoDaExecucao = () => {};
        const declaracoes = await analisar([
            'classe A { paraTexto() { retorna "objA" } }',
            'var a = A()',
            'var x = 1',
            'escreva(a, x = 2, 3)',
        ]);
        interpretador.pontosParada = [{ hashArquivo: -1, linha: 4 }];
        interpretador.prepararParaDepuracao(declaracoes);
        await interpretador.instrucaoContinuarInterpretacao();
        expect(interpretador.pontoDeParadaAtivo).toBe(true);
        const escreva: any = declaracoes[declaracoes.length - 1];
        const texto = await interpretador.avaliarArgumentosEscreva(escreva.argumentos);
        expect(texto).toContain('objA');
        expect(texto).toContain('3');
    });

    it('instrucaoProximoESair() conclui o escopo', async () => {
        const saidas: string[] = [];
        const interpretador = new InterpretadorComDepuracao(process.cwd(), (t: string) => saidas.push(t), () => {});
        interpretador.finalizacaoDaExecucao = () => {};
        interpretador.pontosParada = [{ hashArquivo: -1, linha: 2 }];
        interpretador.prepararParaDepuracao(await analisar(['var a = 1', 'escreva(a)', 'escreva(a + 1)']));
        await interpretador.instrucaoContinuarInterpretacao();
        expect(interpretador.pontoDeParadaAtivo).toBe(true);
        interpretador.pontoDeParadaAtivo = false;
        await interpretador.instrucaoProximoESair();
        expect(saidas).toEqual(['1', '2']);
    });
});

describe('InterpretadorComDepuracao - continuar após ponto de parada dentro de blocos', () => {
    it.each([
        [['para (var i = 0; i < 2; i++) {', '    escreva(i)', '}'], 2, [2, 2], ['0', '1']],
        [['var i = 0', 'fazer {', '    i = i + 1', '} enquanto i < 2', 'escreva(i)'], 3, [3, 3], ['2']],
        [['se verdadeiro {', '    escreva(1)', '    escreva(2)', '}'], 2, [2], ['1', '2']],
        [['var i = 0', 'enquanto i < 2 {', '    i = i + 1', '}', 'escreva(i)'], 3, [3, 3], ['2']],
        [['para cada x em [1, 2] {', '    escreva(x)', '}'], 2, [2, 2], ['1', '2']],
        [['escolha 1 {', '    caso 1:', '        escreva(1)', '        escreva(2)', '}', 'escreva(3)'], 4, [4], ['1', '2', '3']],
        [
            ['para (var i = 0; i < 2; i++) {', '    para (var j = 0; j < 2; j++) {', '        escreva(i * 10 + j)', '    }', '}'],
            3,
            [3, 3, 3, 3],
            ['0', '1', '10', '11'],
        ],
        [['se falso {', '    escreva(1)', '} senao {', '    escreva(2)', '    escreva(3)', '}'], 4, [4], ['2', '3']],
        [['funcao f() {', '    retorna verdadeiro', '}', 'se f() {', '    escreva(1)', '}'], 2, [2], ['1']],
        [['var i = 0', 'para (; i < 2; i++) {', '    escreva(i)', '}'], 3, [3, 3], ['0', '1']],
        [
            ['funcao f() {', '    para (var i = 0; i < 2; i++) {', '        escreva(i)', '    }', '}', 'f()', 'escreva(9)'],
            3,
            [3, 3],
            ['0', '1', '9'],
        ],
    ])(
        'Continuar após ponto de parada em %j',
        async (codigo: string[], linhaPontoParada: number, paradasEsperadas: number[], saidasEsperadas: string[]) => {
            const saidas: string[] = [];
            const interpretador = new InterpretadorComDepuracao(process.cwd(), (texto: string) => saidas.push(texto), () => {});
            let execucaoFinalizada = false;
            interpretador.finalizacaoDaExecucao = () => {
                execucaoFinalizada = true;
            };
            const retornoAvaliadorSintatico = await new AvaliadorSintatico().analisar(new Lexador().mapear(codigo, -1), -1);
            expect(retornoAvaliadorSintatico.erros).toHaveLength(0);
            interpretador.pontosParada = [{ hashArquivo: -1, linha: linhaPontoParada }];
            interpretador.prepararParaDepuracao(retornoAvaliadorSintatico.declaracoes);
            await interpretador.instrucaoContinuarInterpretacao();

            const paradas: number[] = [];
            // O limite evita que um laço infinito trave o teste.
            while (interpretador.pontoDeParadaAtivo && paradas.length < 10) {
                paradas.push(interpretador.linhaDeclaracaoAtual);
                interpretador.pontoDeParadaAtivo = false;
                await interpretador.instrucaoContinuarInterpretacao();
            }

            expect(paradas).toEqual(paradasEsperadas);
            expect(saidas).toEqual(saidasEsperadas);
            expect(execucaoFinalizada).toBe(true);
        }
    );
});

describe('Interpretador com Depuração - paradas em tente e em laços', () => {
    const programas: { [nome: string]: string } = {
        simples:
            'tente {|escreva("t1")|escreva("t2")|} pegue {|escreva("p")|} senão {|escreva("s1")|escreva("s2")|} finalmente {|escreva("f1")|escreva("f2")|}|escreva("fim")',
        falha:
            'tente {|escreva("t")|falhar "x"|} pegue (erro) {|escreva(erro.mensagem)|escreva("p2")|} senão {|escreva("s")|} finalmente {|escreva("f")|}|escreva("fim")',
        semPegue:
            'tente {|tente {|falhar "x"|} finalmente {|escreva("f1")|escreva("f2")|}|escreva("nunca")|} pegue (erro) {|escreva(erro.mensagem)|}|escreva("fim")',
        vazio:
            'tente {|} pegue {|} senão {|} finalmente {|}|escreva("fim")',
        vazioFin:
            'tente {|falhar "x"|} pegue {|} finalmente {|}|escreva("fim")',
        ultimo:
            'escreva("a")|tente {|escreva("t")|} finalmente {|escreva("f")|}',
        aninhado:
            'tente {|tente {|escreva("t")|} pegue {|escreva("p")|} senão {|falhar "s"|} finalmente {|escreva("f1")|}|escreva("nunca")|} pegue (erro) {|escreva(erro.mensagem)|} finalmente {|escreva("f2")|}|escreva("fim")',
        aninhadoUltimo:
            'tente {|tente {|escreva("t")|} finalmente {|escreva("f1")|}|} finalmente {|escreva("f2")|}|escreva("fim")',
        relancar:
            'tente {|tente {|falhar "1"|} pegue {|escreva("p")|falhar "2"|} finalmente {|escreva("f")|}|} pegue (erro) {|escreva(erro.mensagem)|}|escreva("fim")',
        errFin:
            'tente {|tente {|falhar "1"|} finalmente {|escreva("f")|falhar "3"|}|} pegue (erro) {|escreva(erro.mensagem)|}|escreva("fim")',
        se:
            'var a = 1|tente {|se (a == 1) {|escreva("s1")|escreva("s2")|}|escreva("d")|} finalmente {|escreva("f")|}|escreva("fim")',
        seUltimo:
            'var a = 1|tente {|escreva("t")|se (a == 1) {|escreva("s1")|falhar "e"|}|} pegue (erro) {|escreva(erro.mensagem)|} finalmente {|escreva("f")|}|escreva("fim")',
        seFim:
            'var a = 1|tente {|se (a == 1) {|escreva("s1")|}|} finalmente {|escreva("f")|}|escreva("fim")',
        tenteEmSe:
            'var a = 1|se (a == 1) {|tente {|falhar "e"|} pegue {|escreva("p")|} finalmente {|escreva("f")|}|}|escreva("fim")',
        ret:
            'funcao f() {|tente {|escreva("t")|retorna 1|} pegue {|escreva("p")|} senão {|escreva("s")|} finalmente {|escreva("f")|}|escreva("nunca")|}|var r = f()|escreva(r)|escreva("fim")',
        retSe:
            'funcao f(a) {|tente {|se (a == 1) {|escreva("t")|retorna 1|}|escreva("nunca")|} finalmente {|escreva("f")|}|retorna 9|}|var r = f(1)|escreva(r)|escreva("fim")',
        retPegue:
            'funcao f() {|tente {|falhar "x"|} pegue (erro) {|escreva("p")|retorna erro.mensagem|} finalmente {|escreva("f")|}|retorna 9|}|var r = f()|escreva(r)|escreva("fim")',
        retFin:
            'funcao f() {|tente {|retorna 1|} finalmente {|escreva("f")|retorna 4|}|}|var r = f()|escreva(r)|escreva("fim")',
        retFinErro:
            'funcao f() {|tente {|falhar "x"|} finalmente {|escreva("f")|retorna 4|}|}|var r = f()|escreva(r)|escreva("fim")',
        reatribui:
            'funcao f() {|var x = 1|tente {|retorna x|} finalmente {|x = 2|escreva("f")|}|}|var r = f()|escreva(r)|escreva("fim")',
        retAninhado:
            'funcao f() {|tente {|tente {|retorna 1|} finalmente {|escreva("a")|}|} finalmente {|escreva("b")|}|retorna 9|}|var r = f()|escreva(r)|escreva("fim")',
        semRetorno:
            'funcao f() {|tente {|escreva("t")|} finalmente {|escreva("f")|}|}|f()|escreva("fim")',
        erroEmFuncao:
            'funcao f() {|escreva("a")|falhar "g"|}|tente {|f()|escreva("nunca")|} pegue (erro) {|escreva(erro.mensagem)|} finalmente {|escreva("f")|}|escreva("fim")',
        erroTenteEmFuncao:
            'funcao f() {|tente {|escreva("a")|falhar "g"|} finalmente {|escreva("ff")|}|}|tente {|f()|escreva("nunca")|} pegue (erro) {|escreva(erro.mensagem)|}|escreva("fim")',
        funcNoTente:
            'funcao g() {|escreva("g")|retorna 5|}|tente {|var x = g()|escreva(x)|} pegue {|escreva("p")|} senão {|escreva("s")|} finalmente {|escreva("f")|}|escreva("fim")',
        sustarEnq:
            'var i = 0|enquanto (i < 3) {|i = i + 1|tente {|se (i == 2) {|sustar|}|escreva(i)|} finalmente {|escreva("f")|}|escreva("d")|}|escreva("fim")',
        continuaEnq:
            'var i = 0|enquanto (i < 3) {|i = i + 1|tente {|se (i == 2) {|continua|}|escreva(i)|} finalmente {|escreva("f")|}|escreva("d")|}|escreva("fim")',
        sustarEnqDireto:
            'var i = 0|enquanto (i < 3) {|i = i + 1|tente {|sustar|} finalmente {|escreva("f")|}|escreva("d")|}|escreva("fim")',
        sustarPara:
            'para (var i = 0; i < 3; i = i + 1) {|tente {|se (i == 1) {|sustar|}|escreva(i)|} finalmente {|escreva("f")|}|escreva("d")|}|escreva("fim")',
        continuaPara:
            'para (var i = 0; i < 3; i = i + 1) {|tente {|se (i == 1) {|continua|}|escreva(i)|} finalmente {|escreva("f")|}|escreva("d")|}|escreva("fim")',
        paraCada:
            'para cada i em [1, 2, 3] {|tente {|se (i == 2) {|continua|}|escreva(i)|} finalmente {|escreva("f")|}|escreva("d")|}|escreva("fim")',
        fazer:
            'var i = 0|fazer {|i = i + 1|tente {|se (i == 2) {|sustar|}|escreva(i)|} finalmente {|escreva("f")|}|} enquanto (i < 4)|escreva("fim")',
        lacoNoTente:
            'var i = 0|tente {|enquanto (i < 2) {|i = i + 1|escreva(i)|}|escreva("d")|} finalmente {|escreva("f")|}|escreva("fim")',
        falhaNoLaco:
            'var i = 0|tente {|enquanto (i < 2) {|i = i + 1|escreva(i)|falhar "e"|}|} pegue (erro) {|escreva(erro.mensagem)|} finalmente {|escreva("f")|}|escreva("fim")',
        semCaptura:
            'tente {|escreva("t")|falhar "x"|} finalmente {|escreva("f")|}|escreva("nunca")',
        enq:
            'var i = 0|enquanto (i < 3) {|i = i + 1|escreva(i)|}|escreva("fim")',
        enqZero:
            'var i = 5|enquanto (i < 3) {|escreva(i)|}|escreva("fim")',
        enqUltimo:
            'var i = 0|enquanto (i < 2) {|i = i + 1|escreva(i)|}',
        enqSustar:
            'var i = 0|enquanto (i < 3) {|i = i + 1|se (i == 2) {|sustar|}|escreva(i)|}|escreva("fim")',
        enqContinua:
            'var i = 0|enquanto (i < 3) {|i = i + 1|se (i == 2) {|continua|}|escreva(i)|}|escreva("fim")',
        enqSustarDireto:
            'enquanto (verdadeiro) {|escreva("a")|sustar|}|escreva("b")|escreva("fim")',
        enqSeUltimo:
            'var i = 0|enquanto (i < 3) {|i = i + 1|se (i == 2) {|escreva(i)|}|}|escreva("fim")',
        para:
            'para (var i = 0; i < 3; i = i + 1) {|escreva(i)|}|escreva("fim")',
        paraSustar:
            'para (var i = 0; i < 4; i = i + 1) {|se (i == 2) {|sustar|}|escreva(i)|}|escreva("fim")',
        paraContinua:
            'para (var i = 0; i < 4; i = i + 1) {|se (i == 2) {|continua|}|escreva(i)|}|escreva("fim")',
        paraAninhado:
            'para (var i = 0; i < 2; i = i + 1) {|para (var j = 0; j < 2; j = j + 1) {|escreva(i * 10 + j)|}|escreva("d")|}|escreva("fim")',
        paraAninhadoUltimo:
            'para (var i = 0; i < 2; i = i + 1) {|para (var j = 0; j < 2; j = j + 1) {|escreva(i * 10 + j)|}|}|escreva("fim")',
        paraAninhadoSustar:
            'para (var i = 0; i < 2; i = i + 1) {|para (var j = 0; j < 3; j = j + 1) {|se (j == 1) {|sustar|}|escreva(i * 10 + j)|}|escreva("d")|}|escreva("fim")',
        fazerSimples:
            'var i = 0|fazer {|i = i + 1|escreva(i)|} enquanto (i < 3)|escreva("fim")',
        fazerUma:
            'var i = 9|fazer {|escreva(i)|} enquanto (i < 3)|escreva("fim")',
        fazerSustar:
            'var i = 0|fazer {|i = i + 1|se (i == 2) {|sustar|}|escreva(i)|} enquanto (i < 4)|escreva("fim")',
        fazerContinua:
            'var i = 0|fazer {|i = i + 1|se (i == 2) {|continua|}|escreva(i)|} enquanto (i < 3)|escreva("fim")',
        cada:
            'para cada i em [1, 2, 3] {|escreva(i)|escreva("d")|}|escreva("fim")',
        cadaVazio:
            'var v = []|para cada i em v {|escreva(i)|}|escreva("fim")',
        cadaSustar:
            'para cada i em [1, 2, 3] {|se (i == 2) {|sustar|}|escreva(i)|}|escreva("fim")',
        cadaContinua:
            'para cada i em [1, 2, 3] {|se (i == 2) {|continua|}|escreva(i)|}|escreva("fim")',
        cadaAninhado:
            'para cada i em [1, 2] {|para cada j em [3, 4] {|escreva(i * 10 + j)|}|escreva("d")|}|escreva("fim")',
        funcEnq:
            'funcao f() {|var i = 0|enquanto (i < 3) {|i = i + 1|escreva(i)|}|retorna i|}|var r = f()|escreva(r)|escreva("fim")',
        funcPara:
            'funcao f() {|var s = 0|para (var i = 0; i < 3; i = i + 1) {|s = s + i|}|retorna s|}|var r = f()|escreva(r)|escreva("fim")',
        funcCada:
            'funcao f() {|var s = 0|para cada x em [1, 2, 3] {|s = s + x|}|retorna s|}|var r = f()|escreva(r)|escreva("fim")',
        funcFazer:
            'funcao f() {|var i = 0|fazer {|i = i + 1|} enquanto (i < 3)|retorna i|}|var r = f()|escreva(r)|escreva("fim")',
        funcRetLaco:
            'funcao f() {|para (var i = 0; i < 5; i = i + 1) {|se (i == 2) {|retorna i|}|}|retorna 9|}|var r = f()|escreva(r)|escreva("fim")',
        funcRetCada:
            'funcao f() {|para cada x em [7, 8] {|se (x == 8) {|retorna x|}|escreva(x)|}|retorna 9|}|var r = f()|escreva(r)|escreva("fim")',
        chamadaNoLaco:
            'funcao f(x) {|retorna x * 2|}|para (var i = 0; i < 3; i = i + 1) {|var r = f(i)|escreva(r)|}|escreva("fim")',
        chamadaNoEnq:
            'funcao f(x) {|escreva("f")|retorna x * 2|}|var i = 0|enquanto (i < 2) {|i = i + 1|var r = f(i)|escreva(r)|}|escreva("fim")',
        escolha:
            'var i = 0|enquanto (i < 3) {|i = i + 1|escolha (i) {|caso 1:|escreva("um")|caso 2:|escreva("dois")|padrao:|escreva("p")|}|escreva(i)|}|escreva("fim")',
        escolhaSustar:
            'var i = 0|enquanto (i < 3) {|i = i + 1|escolha (i) {|caso 2:|escreva("dois")|sustar|padrao:|escreva("p")|}|escreva(i)|}|escreva("fim")',
        seAninhado:
            'var a = 1|se (a == 1) {|se (a == 1) {|escreva("x")|}|}|escreva("fim")',
        seAninhado2:
            'var a = 1|se (a == 1) {|se (a == 1) {|escreva("x")|}|escreva("y")|}|escreva("fim")',
        seEmFunc:
            'funcao f(a) {|se (a == 1) {|se (a == 1) {|escreva("x")|}|}|escreva("z")|retorna 3|}|var r = f(1)|escreva(r)|escreva("fim")',
    };
    const programasSemCaptura = ['semCaptura'];
    const LIMITE_PASSOS = 300;

    const analisar = async (codigo: string[]) => {
        const retorno = await new AvaliadorSintatico().analisar(new Lexador().mapear(codigo, -1), -1);
        expect(retorno.erros).toHaveLength(0);
        return retorno.declaracoes;
    };

    const executarSemDepuracao = async (codigo: string[]) => {
        const saidas: string[] = [];
        const funcaoSaida = (texto: string) => saidas.push(texto);
        const interpretador = new Interpretador(process.cwd(), false, funcaoSaida, funcaoSaida);
        const retorno = await interpretador.interpretar(await analisar(codigo));
        return { saidas, erros: retorno.erros.length, finalizada: true };
    };

    const depurar = async (
        codigo: string[],
        pontosParada: number[],
        aoParar: (interpretador: InterpretadorComDepuracao, parada: number) => Promise<any>
    ) => {
        const saidas: string[] = [];
        const funcaoSaida = (texto: string) => saidas.push(texto);
        const interpretador = new InterpretadorComDepuracao(process.cwd(), funcaoSaida, funcaoSaida);
        let finalizada = false;
        interpretador.finalizacaoDaExecucao = () => {
            finalizada = true;
        };
        interpretador.pontosParada = pontosParada.map((linha) => ({ hashArquivo: -1, linha }));
        interpretador.prepararParaDepuracao(await analisar(codigo));

        const linhas: number[] = [];
        for (let parada = 0; !finalizada && parada < LIMITE_PASSOS; parada++) {
            interpretador.pontoDeParadaAtivo = false;
            await aoParar(interpretador, parada);
            if (interpretador.pontoDeParadaAtivo) linhas.push(interpretador.linhaDeclaracaoAtual);
        }
        return { linhas, resultado: { saidas, erros: interpretador.erros.length, finalizada } };
    };

    const continuar = async (interpretador: InterpretadorComDepuracao) => {
        interpretador.comando = 'continuar';
        await interpretador.instrucaoContinuarInterpretacao();
    };

    const proximo = async (interpretador: InterpretadorComDepuracao) => {
        interpretador.comando = 'proximo';
        await interpretador.instrucaoPasso();
    };

    const adentrar = async (interpretador: InterpretadorComDepuracao) => {
        interpretador.comando = 'adentrarEscopo';
        await interpretador.instrucaoPasso();
    };

    beforeEach(() => {
        jest.spyOn(console, 'log').mockImplementation(() => {});
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it.each(Object.keys(programas))('Pontos de parada em cada linha de %s', async (nome: string) => {
        const codigo = programas[nome].split('|');
        const esperado = await executarSemDepuracao(codigo);
        for (let linha = 1; linha <= codigo.length; linha++) {
            const { resultado } = await depurar(codigo, [linha], continuar);
            expect({ linha, ...resultado }).toEqual({ linha, ...esperado });
        }
        const todas = await depurar(codigo, codigo.map((_, i) => i + 1), continuar);
        expect(todas.resultado).toEqual(esperado);
    });

    it.each(Object.keys(programas).filter((nome) => !programasSemCaptura.includes(nome)))(
        'Passo a passo em %s',
        async (nome: string) => {
            const codigo = programas[nome].split('|');
            const esperado = await executarSemDepuracao(codigo);
            expect((await depurar(codigo, [], proximo)).resultado).toEqual(esperado);
            expect((await depurar(codigo, [], adentrar)).resultado.finalizada).toBe(true);
        }
    );

    it.each(Object.keys(programas).filter((nome) => !programasSemCaptura.includes(nome)))(
        'Sair do escopo em %s',
        async (nome: string) => {
            const codigo = programas[nome].split('|');
            const esperado = await executarSemDepuracao(codigo);
            for (let linha = 1; linha <= codigo.length; linha++) {
                const { resultado } = await depurar(codigo, [linha], async (interpretador, parada) => {
                    if (parada !== 1) return await continuar(interpretador);
                    interpretador.comando = 'continuar';
                    await interpretador.instrucaoProximoESair();
                });
                expect({ linha, ...resultado }).toEqual({ linha, ...esperado });
            }
        }
    );

    it('Para uma vez em cada ponto de parada, na ordem dos blocos', async () => {
        const codigo = programas['simples'].split('|');
        const { linhas } = await depurar(codigo, [2, 7, 10, 13], continuar);
        expect(linhas).toEqual([2, 7, 10, 13]);
    });

    it.each(Object.keys(programas).filter((nome) => !programasSemCaptura.includes(nome)))(
        'Passos depois de um ponto de parada em %s',
        async (nome: string) => {
            const codigo = programas[nome].split('|');
            const esperado = await executarSemDepuracao(codigo);
            for (let linha = 1; linha <= codigo.length; linha++) {
                const { resultado } = await depurar(codigo, [linha], (interpretador, parada) =>
                    parada >= 1 && parada <= 3 ? proximo(interpretador) : continuar(interpretador)
                );
                expect({ linha, ...resultado }).toEqual({ linha, ...esperado });
            }
        }
    );

    it('Passo a passo, um erro sem pegue é rejeitado', async () => {
        const codigo = programas['semCaptura'].split('|');
        await expect(depurar(codigo, [], proximo)).rejects.toBeDefined();
    });
});
