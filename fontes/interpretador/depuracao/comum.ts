import cloneDeep from 'lodash.clonedeep';

import { Binario, Chamada, Leia, Literal } from '../../construtos';
import {
    Bloco,
    Declaracao,
    Enquanto,
    Escolha,
    Escreva,
    Expressao,
    Fazer,
    Para,
    ParaCada,
    Retorna,
    Se,
    Tente,
} from '../../declaracoes';
import {
    ConstrutoInterface,
    InterpretadorComDepuracaoInterface,
    ResultadoParcialInterpretadorInterface,
} from '../../interfaces';
import { Quebra, SustarQuebra, ContinuarQuebra, RetornoQuebra, obterQuebra } from '../../quebras';
import { PontoParada } from '../../depuracao';
import {
    EscopoExecucaoInterface,
    EstadoTente,
    SaidaBloco,
    TipoEscopoExecucao,
} from '../../interfaces/escopo-execucao';
import { inferirTipoVariavel } from '../../inferenciador';
import { EspacoMemoria } from '../espaco-memoria';
import { ObjetoDeleguaClasse } from '../estruturas';

const ITERACOES_PARA_CEDER_CONTROLE = 1000;

async function cederControle(iteracoes: number): Promise<void> {
    if (iteracoes % ITERACOES_PARA_CEDER_CONTROLE === 0) {
        await new Promise<void>((resolve) => {
            if (typeof setImmediate !== 'undefined') {
                setImmediate(resolve);
            } else {
                setTimeout(resolve, 0);
            }
        });
    }
}

async function avaliarArgumentosEscreva(
    interpretador: InterpretadorComDepuracaoInterface,
    argumentos: ConstrutoInterface[]
): Promise<string> {
    let formatoTexto: string = '';

    for (const argumento of argumentos) {
        const resultadoAvaliacao = await interpretador.avaliar(argumento);
        let valor = interpretador.resolverValor(resultadoAvaliacao);

        if (valor instanceof ObjetoDeleguaClasse) {
            const metodoParaTexto = valor.classe.encontrarMetodo('paraTexto');
            if (metodoParaTexto) {
                const funcaoBound = metodoParaTexto.funcaoPorMetodoDeClasse(valor);
                valor = interpretador.resolverValor(await funcaoBound.chamar(interpretador as any, []));
            }
        }

        formatoTexto += `${interpretador.paraTexto(valor)} `;
    }

    return formatoTexto.trimEnd();
}

/**
 * Resolve problema de literais que tenham vírgulas, e confundem a resolução de chamadas.
 * @param valor O valor do argumento, que pode ser um literal com virgulas.
 * @returns Uma string com vírgulas escapadas.
 */
function escaparVirgulas(valor: any) {
    return String(valor).replace(/,/i, ',');
}

/**
 * Gera um identificador para resolução de chamadas.
 * Usado para não chamar funções repetidamente quando usando instruções
 * de passo, como "próximo" ou "adentrar-escopo".
 * @param expressao A expressão de chamada.
 * @returns Uma `Promise` que resolve como `string`.
 */
async function gerarIdResolucaoChamada(
    interpretador: InterpretadorComDepuracaoInterface,
    expressao: Chamada
): Promise<string> {
    const argumentosResolvidos = [];
    if (expressao.argumentos && expressao.argumentos.length > 0) {
        for (let argumento of expressao.argumentos) {
            if (argumento instanceof Leia) {
                argumentosResolvidos.push(`leia_${argumento.id}`);
            } else {
                argumentosResolvidos.push(await interpretador.avaliar(argumento));
            }
        }
    }

    return argumentosResolvidos.reduce(
        (acumulador, argumento) =>
            (acumulador += `,${argumento == null ? 'null' : escaparVirgulas(
                argumento.hasOwnProperty('valor') ? argumento.valor : argumento
            )}`),
        expressao.id
    );
}

/**
 * Para fins de depuração, verifica se há ponto de parada no mesmo pragma da declaração.
 * @param declaracao A declaração a ser executada.
 * @returns `true` quando execução deve parar. `false` caso contrário.
 */
function verificarPontoParada(
    interpretador: InterpretadorComDepuracaoInterface,
    declaracao: Declaracao
): boolean {
    const buscaPontoParada: PontoParada[] = interpretador.pontosParada.filter(
        (p: PontoParada) => p.hashArquivo === declaracao.hashArquivo && p.linha === declaracao.linha
    );

    if (buscaPontoParada.length > 0) {
        console.log(`Ponto de parada encontrado. Linha: ${declaracao.linha}.`);
        return true;
    }

    return false;
}

/**
 * Quando um construto ou declaração possui id, significa que o interpretador
 * deve resolver a avaliação e guardar seu valor até o final do escopo.
 * Isso serve para quando a linguagem está em modo de depuração, e o contexto
 * da execução deixa de existir com um ponto de parada, por exemplo.
 * @param expressao A expressão a ser avaliada.
 * @returns O resultado da avaliação.
 */
export async function avaliar(
    interpretador: InterpretadorComDepuracaoInterface,
    expressao: ConstrutoInterface | Declaracao
): Promise<any> {
    if (expressao.hasOwnProperty('id')) {
        const escopoAtual = interpretador.pilhaEscoposExecucao.topoDaPilha();
        const idChamadaComArgumentos = await gerarIdResolucaoChamada(
            interpretador,
            expressao as Chamada
        );
        if (escopoAtual.espacoMemoria.resolucoesChamadas.hasOwnProperty(idChamadaComArgumentos)) {
            return escopoAtual.espacoMemoria.resolucoesChamadas[idChamadaComArgumentos];
        }
    }

    return await expressao.aceitar(interpretador);
}

export async function visitarExpressaoReferenciaFuncao(
    interpretador: InterpretadorComDepuracaoInterface,
    visitarExpressaoReferenciaFuncaoAncestral: (expressao: any) => Promise<any>,
    expressao: any
): Promise<any> {
    return await visitarExpressaoReferenciaFuncaoAncestral(expressao);
}

export async function visitarExpressaoArgumentoReferenciaFuncao(
    interpretador: InterpretadorComDepuracaoInterface,
    visitarExpressaoArgumentoReferenciaFuncaoAncestral: (expressao: any) => Promise<any>,
    expressao: any
): Promise<any> {
    return await visitarExpressaoArgumentoReferenciaFuncaoAncestral(expressao);
}

export async function visitarExpressaoDeChamada(
    interpretador: InterpretadorComDepuracaoInterface,
    visitarExpressaoDeChamadaAncestral: (expressao: Chamada) => Promise<any>,
    expressao: Chamada
): Promise<any> {
    const _idChamadaComArgumentos = await gerarIdResolucaoChamada(interpretador, expressao);
    // Usado na abertura do bloco de escopo da chamada.
    interpretador.idChamadaAtual = _idChamadaComArgumentos;

    const executandoChamadaAnterior = interpretador.executandoChamada;
    interpretador.executandoChamada = true;
    interpretador.proximoEscopo = 'funcao';
    let retorno: any;
    try {
        retorno = await visitarExpressaoDeChamadaAncestral(expressao);
    } finally {
        interpretador.executandoChamada = executandoChamadaAnterior;
    }

    // Se a execução parou dentro da função, um `retorna` que espera um `finalmente` já pode
    // ter guardado o valor da chamada.
    const pilha = interpretador.pilhaEscoposExecucao.pilha;
    const indiceEscopoFuncao = pilha.findIndex(
        (escopo: EscopoExecucaoInterface) => escopo.idChamada === _idChamadaComArgumentos
    );
    if (
        indiceEscopoFuncao >= 0 &&
        pilha
            .slice(indiceEscopoFuncao)
            .some((escopo: EscopoExecucaoInterface) =>
                escopo.espacoMemoria.resolucoesChamadas.hasOwnProperty(_idChamadaComArgumentos)
            )
    ) {
        return retorno;
    }

    const escopoAtual = interpretador.pilhaEscoposExecucao.topoDaPilha();
    escopoAtual.espacoMemoria.resolucoesChamadas[_idChamadaComArgumentos] = retorno;
    return retorno;
}

export async function visitarDeclaracaoEnquanto(
    interpretador: InterpretadorComDepuracaoInterface,
    declaracao: Enquanto
): Promise<any> {
    const escopoAtual = interpretador.pilhaEscoposExecucao.topoDaPilha();
    switch (interpretador.comando) {
        case 'proximo':
            if (interpretador.eVerdadeiro(await interpretador.avaliar(declaracao.condicao))) {
                escopoAtual.emLacoRepeticao = true;
                return interpretador.executarBloco((declaracao.corpo as Bloco).declaracoes);
            }

            escopoAtual.emLacoRepeticao = false;
            return null;
        default:
            let retornoExecucao: any;
            let iteracoes = 0;
            while (
                !(retornoExecucao instanceof Quebra || (retornoExecucao && retornoExecucao.valorRetornado instanceof Quebra)) &&
                !interpretador.pontoDeParadaAtivo &&
                interpretador.comando !== 'pausar' &&
                interpretador.eVerdadeiro(await interpretador.avaliar(declaracao.condicao))
            ) {
                escopoAtual.emLacoRepeticao = true;
                try {
                    await cederControle(++iteracoes);
                    retornoExecucao = await interpretador.executar(declaracao.corpo);
                    if (retornoExecucao instanceof SustarQuebra || (retornoExecucao && retornoExecucao.valorRetornado instanceof SustarQuebra)) {
                        return null;
                    }

                    if (
                        retornoExecucao instanceof ContinuarQuebra ||
                        (retornoExecucao && retornoExecucao.valorRetornado instanceof ContinuarQuebra)
                    ) {
                        retornoExecucao = null;
                    }
                } catch (erro: any) {
                    return Promise.reject(erro);
                }
            }

            escopoAtual.emLacoRepeticao = false;
            return retornoExecucao;
    }
}

/**
 * Execução de uma escrita na saída configurada, que pode ser `console` (padrão) ou
 * alguma função para escrever numa página Web.
 * Se ponto de parada foi ativado durante a avaliação de argumentos, não escreve.
 * @param declaracao A declaração.
 * @returns Sempre nulo, por convenção de visita.
 */
export async function visitarDeclaracaoEscreva(
    interpretador: InterpretadorComDepuracaoInterface,
    declaracao: Escreva
): Promise<any> {
    try {
        const formatoTexto: string = await avaliarArgumentosEscreva(
            interpretador,
            declaracao.argumentos
        );
        if (interpretador.pontoDeParadaAtivo) {
            return null;
        }

        interpretador.funcaoDeRetorno(formatoTexto);
        return null;
    } catch (erro: any) {
        interpretador.erros.push({
            erroInterno: erro,
            linha: declaracao.linha,
            hashArquivo: declaracao.hashArquivo,
        });
    }
}

export async function visitarDeclaracaoPara(
    interpretador: InterpretadorComDepuracaoInterface,
    declaracao: Para
): Promise<any> {
    // Aqui precisamos clonar a declaração porque modificamos
    // algumas propriedades que indicam o estado da execução dela.
    // Por exemplo, se chamamos uma função que tem dentro dela um bloco Para,
    // cada execução do bloco precisa de uma inicialização diferente.
    const cloneDeclaracao = cloneDeep(declaracao) as Para;
    const corpoExecucao = cloneDeclaracao.corpo as Bloco;

    const declaracaoInicializador = Array.isArray(cloneDeclaracao.inicializador)
        ? declaracao.inicializador[0]
        : declaracao.inicializador;

    // Ao retomar a execução depois de um ponto de parada dentro do corpo do laço,
    // o laço continua de onde estava: o inicializador não pode ser executado de novo.
    const retomando = (declaracao as any).retomarDepuracao === true;
    (declaracao as any).retomarDepuracao = false;

    if (declaracaoInicializador !== null && !retomando) {
        await interpretador.avaliar(declaracaoInicializador);
    }

    // O incremento vai ao final do bloco de escopo.
    if (cloneDeclaracao.incrementar !== null) {
        corpoExecucao.declaracoes.push(new Expressao(cloneDeclaracao.incrementar));
    }

    cloneDeclaracao.inicializada = true;
    const escopoAtual = interpretador.pilhaEscoposExecucao.topoDaPilha();
    switch (interpretador.comando) {
        case 'proximo':
            if (
                cloneDeclaracao.condicao !== null &&
                interpretador.eVerdadeiro(await interpretador.avaliar(cloneDeclaracao.condicao))
            ) {
                escopoAtual.emLacoRepeticao = true;

                const resultadoBloco = interpretador.executarBloco(corpoExecucao.declaracoes);
                return resultadoBloco;
            }

            escopoAtual.emLacoRepeticao = false;
            return null;
        default:
            let retornoExecucao: any;
            let iteracoes = 0;
            while (
                !(retornoExecucao instanceof Quebra || (retornoExecucao && retornoExecucao.valorRetornado instanceof Quebra)) &&
                !interpretador.pontoDeParadaAtivo &&
                interpretador.comando !== 'pausar'
            ) {
                if (
                    cloneDeclaracao.condicao !== null &&
                    !interpretador.eVerdadeiro(
                        await interpretador.avaliar(cloneDeclaracao.condicao)
                    )
                ) {
                    break;
                }

                try {
                    await cederControle(++iteracoes);
                    retornoExecucao = await interpretador.executar(corpoExecucao);
                    if (retornoExecucao instanceof SustarQuebra || (retornoExecucao && retornoExecucao.valorRetornado instanceof SustarQuebra)) {
                        return null;
                    }

                    if (
                        retornoExecucao instanceof ContinuarQuebra ||
                        (retornoExecucao && retornoExecucao.valorRetornado instanceof ContinuarQuebra)
                    ) {
                        retornoExecucao = null;
                        if (cloneDeclaracao.incrementar !== null) {
                            await interpretador.avaliar(cloneDeclaracao.incrementar);
                        }
                    }
                } catch (erro: any) {
                    return Promise.reject(erro);
                }
            }
            // escopoAtual.emLacoRepeticao = false;
            return retornoExecucao;
    }
}

export async function visitarDeclaracaoFazer(
    interpretador: InterpretadorComDepuracaoInterface,
    declaracao: Fazer
): Promise<any> {
    let retornoExecucao: any;
    let iteracoes = 0;

    // Ao retomar depois de um ponto de parada dentro do corpo, a iteração interrompida
    // já terminou. Portanto, a condição precisa ser avaliada antes da próxima iteração.
    if ((declaracao as any).retomarDepuracao === true) {
        (declaracao as any).retomarDepuracao = false;
        if (!interpretador.eVerdadeiro(await interpretador.avaliar(declaracao.condicaoEnquanto))) {
            return null;
        }
    }

    do {
        try {
            await cederControle(++iteracoes);
            retornoExecucao = await interpretador.executar(declaracao.caminhoFazer);
            if (retornoExecucao instanceof SustarQuebra || (retornoExecucao && retornoExecucao.valorRetornado instanceof SustarQuebra)) {
                return null;
            }

            if (retornoExecucao instanceof ContinuarQuebra || (retornoExecucao && retornoExecucao.valorRetornado instanceof ContinuarQuebra)) {
                retornoExecucao = null;
            }
        } catch (erro: any) {
            return Promise.reject(erro);
        }
    } while (
        !(retornoExecucao instanceof Quebra || (retornoExecucao && retornoExecucao.valorRetornado instanceof Quebra)) &&
        !interpretador.pontoDeParadaAtivo &&
        interpretador.comando !== 'pausar' &&
        interpretador.eVerdadeiro(await interpretador.avaliar(declaracao.condicaoEnquanto))
    );

    return retornoExecucao;
}

function ehLacoRepeticao(declaracao: Declaracao): boolean {
    return (
        declaracao instanceof Para ||
        declaracao instanceof ParaCada ||
        declaracao instanceof Enquanto ||
        declaracao instanceof Fazer
    );
}

/**
 * Remove o escopo do topo da pilha, preservando as chamadas já resolvidas nele.
 * @returns O escopo removido.
 */
function descartarEscopoDoTopo(
    interpretador: InterpretadorComDepuracaoInterface
): EscopoExecucaoInterface {
    const escopo = interpretador.pilhaEscoposExecucao.topoDaPilha();
    interpretador.pilhaEscoposExecucao.removerUltimo();
    const escopoAnterior = interpretador.pilhaEscoposExecucao.topoDaPilha();
    escopoAnterior.espacoMemoria.resolucoesChamadas = Object.assign(
        escopoAnterior.espacoMemoria.resolucoesChamadas,
        escopo.espacoMemoria.resolucoesChamadas
    );
    interpretador.escopoAtual--;
    return escopo;
}

/**
 * Ao retomar a execução, a pilha de execução do lado do JS que controlava `emDeclaracaoTente` foi
 * perdida. Seu valor é obtido novamente a partir dos escopos.
 */
function sincronizarEmDeclaracaoTente(interpretador: InterpretadorComDepuracaoInterface): void {
    interpretador.emDeclaracaoTente = interpretador.pilhaEscoposExecucao.pilha.some(
        (escopo: EscopoExecucaoInterface) =>
            escopo.estadoTente?.fase === 'tente' || escopo.estadoTente?.fase === 'senao'
    );
}

/**
 * Executa um dos blocos de um `tente`.
 * @param executar A função que executa o bloco.
 * @returns Como o bloco terminou, ou indefinido se a execução parou dentro dele. Neste caso, o
 *          escopo do bloco fica na pilha, e `continuarTente` deve ser chamada ao seu término.
 */
async function executarFaseTente(
    interpretador: InterpretadorComDepuracaoInterface,
    estado: EstadoTente,
    fase: EstadoTente['fase'],
    executar: () => Promise<any>
): Promise<SaidaBloco | undefined> {
    const pilha = interpretador.pilhaEscoposExecucao;
    const escoposAntes = pilha.elementos();
    estado.fase = fase;
    interpretador.emDeclaracaoTente =
        fase === 'tente' || fase === 'senao' || estado.emDeclaracaoTenteAnterior;
    interpretador.proximoEstadoTente = estado;

    try {
        const resultado = await executar();
        if (pilha.elementos() <= escoposAntes) {
            return { resultado };
        }

        // Com o comando `proximo`, um bloco vazio não tem instrução em que parar.
        if (
            pilha.elementos() === escoposAntes + 1 &&
            pilha.topoDaPilha().declaracoes.length === 0
        ) {
            descartarEscopoDoTopo(interpretador);
            return { resultado: undefined };
        }

        return undefined;
    } catch (erro: any) {
        while (pilha.elementos() > escoposAntes) {
            descartarEscopoDoTopo(interpretador);
        }
        return { erro: { valor: erro } };
    } finally {
        interpretador.proximoEstadoTente = undefined;
        interpretador.emDeclaracaoTente = estado.emDeclaracaoTenteAnterior;
    }
}

/**
 * Continua um `tente` a partir do término de um dos seus blocos, executando os que faltam.
 * @param saida Como o bloco da fase atual terminou.
 * @returns Como o `tente` terminou, ou indefinido se a execução parou dentro de outro bloco seu.
 */
async function continuarTente(
    interpretador: InterpretadorComDepuracaoInterface,
    estado: EstadoTente,
    saida: SaidaBloco
): Promise<SaidaBloco | undefined> {
    const { declaracao } = estado;
    let saidaAtual: SaidaBloco | undefined = saida;

    if (estado.fase === 'tente') {
        if (saida.erro) {
            if (declaracao.caminhoPegue.length > 0) {
                const erro = saida.erro.valor;
                saidaAtual = await executarFaseTente(interpretador, estado, 'pegue', () =>
                    (interpretador as any).executarBlocoPegue(
                        declaracao.caminhoPegue,
                        erro,
                        estado.emDeclaracaoTenteAnterior
                    )
                );
            }
        } else if (declaracao.caminhoSenao && !obterQuebra(saida.resultado)) {
            saidaAtual = await executarFaseTente(interpretador, estado, 'senao', () =>
                interpretador.executarBloco(declaracao.caminhoSenao)
            );
        }
    }

    if (!saidaAtual) return undefined;

    if (estado.fase !== 'finalmente') {
        if (!declaracao.caminhoFinalmente) return saidaAtual;

        (interpretador as any).resolverRetornoPendente(saidaAtual.resultado);
        estado.pendente = saidaAtual;
        saidaAtual = await executarFaseTente(interpretador, estado, 'finalmente', () =>
            interpretador.executarBloco(declaracao.caminhoFinalmente)
        );
        if (!saidaAtual) return undefined;
    }

    // `finalmente` terminou. A saída pendente só é substituída por outra, ou por um erro, dele.
    const pendente = estado.pendente as SaidaBloco;
    if (saidaAtual.erro) return saidaAtual;

    if (obterQuebra(saidaAtual.resultado)) {
        if (pendente.erro) {
            // A exceção foi descartada, mas o `pegue` em que ocorreu pode tê-la registrado.
            const erroDescartado = pendente.erro.valor;
            interpretador.erros = interpretador.erros.filter(
                (e_) => e_.erroInterno !== erroDescartado
            );
        }
        return saidaAtual;
    }

    return pendente.erro || obterQuebra(pendente.resultado) ? pendente : saidaAtual;
}

/**
 * Execução de `tente` em modo de depuração.
 *
 * A execução pode parar dentro de qualquer um dos blocos, por um ponto de parada ou por um comando
 * de passo. Por isso, o estado do `tente` fica no escopo do bloco em execução, e quem conclui esse
 * escopo (esta função, `instrucaoContinuarInterpretacao` ou `encerrarEscopos`) continua o `tente`.
 * @param interpretador O interpretador com depuração.
 * @param declaracao A declaração `tente`.
 * @returns O valor retornado pela execução, ou nulo se ela parou.
 */
export async function visitarDeclaracaoTente(
    interpretador: InterpretadorComDepuracaoInterface,
    declaracao: Tente
): Promise<any> {
    const estado: EstadoTente = {
        declaracao,
        fase: 'tente',
        emDeclaracaoTenteAnterior: interpretador.emDeclaracaoTente,
    };

    let saida = await executarFaseTente(interpretador, estado, 'tente', () =>
        interpretador.executarBloco(declaracao.caminhoTente)
    );
    if (saida) {
        saida = await continuarTente(interpretador, estado, saida);
    }

    if (!saida) return null;
    if (saida.erro) throw saida.erro.valor;
    return saida.resultado;
}

/**
 * Nos comandos de passo, encerra o escopo do topo da pilha e os que terminam por consequência:
 * continua `tente` e propaga quebras e erros até o laço, a função ou o `pegue` que os trata.
 * @param saida Como o escopo do topo terminou.
 */
async function encerrarEscopos(
    interpretador: InterpretadorComDepuracaoInterface,
    saida: SaidaBloco
): Promise<void> {
    const pilha = interpretador.pilhaEscoposExecucao;
    let saidaAtual = saida;
    let concluiuTente = false;

    while (pilha.elementos() > 1) {
        if (saidaAtual.erro && !pilha.pilha.some((escopo) => escopo.estadoTente)) {
            throw saidaAtual.erro.valor;
        }

        const escopo = descartarEscopoDoTopo(interpretador);
        if (escopo.estadoTente) {
            sincronizarEmDeclaracaoTente(interpretador);
            const saidaTente = await continuarTente(interpretador, escopo.estadoTente, saidaAtual);
            if (!saidaTente) return;
            saidaAtual = saidaTente;
            concluiuTente = true;
        }

        if (saidaAtual.erro) continue;
        if (pilha.elementos() === 1) return;

        const escopoPai = pilha.topoDaPilha();
        const declaracaoEmAndamento = escopoPai.declaracoes[escopoPai.declaracaoAtual];
        const quebra = obterQuebra(saidaAtual.resultado);
        const paiJaTerminado =
            escopoPai.declaracaoAtual >= escopoPai.declaracoes.length || escopoPai.finalizado;

        if (!quebra && paiJaTerminado) continue;

        // Como acima: a chamada é reexecutada, e encontra o seu resultado.
        if (escopo.tipo === 'funcao' && concluiuTente) return;

        if (quebra) {
            // A chamada é reexecutada, e encontra o valor retornado em `resolucoesChamadas`.
            if (escopo.tipo === 'funcao') return;

            if (quebra instanceof RetornoQuebra || !ehLacoRepeticao(declaracaoEmAndamento)) {
                continue;
            }

            if (quebra instanceof ContinuarQuebra) {
                await prepararRetomadaLaco(interpretador, declaracaoEmAndamento, true);
                return;
            }

            escopoPai.emLacoRepeticao = false;
        } else if (ehLacoRepeticao(declaracaoEmAndamento)) {
            // O laço é reexecutado, e gerencia a própria iteração.
            await prepararRetomadaLaco(interpretador, declaracaoEmAndamento, false);
            return;
        }

        if (escopoPai.declaracaoAtual < escopoPai.declaracoes.length) {
            escopoPai.declaracaoAtual++;
        }

        // A instrução seguinte pode estar depois de um `tente` que termina com este escopo.
        if (
            escopoPai.declaracaoAtual < escopoPai.declaracoes.length ||
            !(concluiuTente || pilha.pilha.some((e_) => e_.estadoTente))
        ) {
            return;
        }
        saidaAtual = {};
    }

    if (saidaAtual.erro) throw saidaAtual.erro.valor;
}

/**
 * Prepara um laço cujo corpo terminou fora da execução original para continuar de onde estava.
 * @param porContinua Se o corpo terminou por `continua`. Neste caso, o incremento de `para`, que
 *                    fica no final do corpo, não foi executado.
 */
async function prepararRetomadaLaco(
    interpretador: InterpretadorComDepuracaoInterface,
    laco: Declaracao,
    porContinua: boolean
): Promise<void> {
    if (laco instanceof Para || laco instanceof Fazer || laco instanceof ParaCada) {
        (laco as any).retomarDepuracao = true;
    }
    if (porContinua && laco instanceof Para && laco.incrementar) {
        await interpretador.avaliar(laco.incrementar);
    }
}

/**
 * Verifica se uma quebra atravessa algum bloco de `tente` antes de chegar ao laço ou à função
 * de que sai.
 */
function quebraAtravessaTente(
    interpretador: InterpretadorComDepuracaoInterface,
    quebra: Quebra
): boolean {
    const pilha = interpretador.pilhaEscoposExecucao.pilha;
    for (let i = pilha.length - 1; i > 0; i--) {
        if (pilha[i].estadoTente) return true;
        if (pilha[i].tipo === 'funcao') return false;
        const escopoPai = pilha[i - 1];
        if (
            !(quebra instanceof RetornoQuebra) &&
            ehLacoRepeticao(escopoPai.declaracoes[escopoPai.declaracaoAtual])
        ) {
            return false;
        }
    }
    return false;
}

/**
 * Ao executar um retorno, manter o valor retornado no Interpretador para
 * uso por linhas que foram executadas com o comando `próximo` do depurador.
 * @param declaracao Uma declaracao Retorna
 * @returns O resultado da execução da visita.
 */
export async function visitarExpressaoRetornar(
    interpretador: InterpretadorComDepuracaoInterface,
    visitarExpressaoRetornarAncestral: (declaracao: Retorna) => Promise<any>,
    declaracao: Retorna
): Promise<RetornoQuebra> {
    // Captura o escopo atual ANTES de avaliar a expressão,
    // pois a avaliação pode abrir novos escopos
    const escopoAtual = interpretador.pilhaEscoposExecucao.topoDaPilha();
    const escoposAntes = interpretador.pilhaEscoposExecucao.elementos();

    const retorno = await visitarExpressaoRetornarAncestral(declaracao);

    // Verifica se novos escopos foram criados durante a avaliação
    const escoposDepois = interpretador.pilhaEscoposExecucao.elementos();
    const novoEscopoFoiCriado = escoposDepois > escoposAntes;

    // Se o retorno é null ou RetornoQuebra com valor null (porque pausamos durante avaliação de expressão,
    // como ao entrar em uma função em modo adentrarEscopo), não marcar como finalizado ainda
    const valorRetorno = retorno && retorno.hasOwnProperty('valor') ? retorno.valor : retorno;

    // Em modo adentrarEscopo, se um novo escopo foi criado (entramos em uma função aninhada),
    // NÃO marcar o escopo atual como finalizado ainda
    if (interpretador.comando === 'adentrarEscopo' && novoEscopoFoiCriado) {
        return retorno;
    }

    // O escopo atual é marcado como finalizado, para notificar a
    // instrução de que deve ser descartado.
    escopoAtual.finalizado = true;

    // Acha o primeiro escopo de função.
    const escopoFuncao = interpretador.pilhaEscoposExecucao.obterEscopoPorTipo('funcao');
    if (escopoFuncao === undefined) {
        return Promise.reject('retorna() chamado fora de execução de função.');
    }

    if (escopoFuncao.idChamada !== undefined) {
        // Resolvido aqui porque um `finalmente` pode reatribuir a variável retornada.
        escopoAtual.espacoMemoria.resolucoesChamadas[escopoFuncao.idChamada] =
            retorno && retorno.hasOwnProperty('valor')
                ? interpretador.resolverValor(retorno.valor)
                : retorno;
    }

    return retorno;
}

// Contador global para gerar IDs únicos de expressões binárias
let contadorBinarioDebug = 0;

/**
 * Gera um identificador único para uma expressão binária.
 * Usado para armazenar estado de avaliação parcial durante step-into.
 * Cada expressão binária recebe um ID único na primeira vez que é encontrada,
 * evitando colisões entre expressões na mesma linha.
 * @param expressao A expressão binária.
 * @returns Um identificador único para esta instância de expressão.
 */
function gerarIdExpressaoBinaria(expressao: any): string {
    // Se a expressão já tem um ID de depuração, reutiliza
    if (!expressao._debugId) {
        // Gera um ID único usando um contador incremental
        expressao._debugId = `binario_${++contadorBinarioDebug}`;
    }
    return expressao._debugId;
}

/**
 * Sobrescreve a visita de expressão binária para permitir step-into em cada lado da expressão.
 * Quando em modo de depuração com step-into, avalia o lado esquerdo primeiro e pausa.
 * Na próxima execução, avalia o lado direito e completa a operação.
 * @param interpretador O interpretador com depuração.
 * @param expressao A expressão binária.
 * @returns O resultado da operação binária.
 */
export async function visitarExpressaoBinaria(
    interpretador: InterpretadorComDepuracaoInterface,
    expressao: Binario
): Promise<any> {
    const escopoAtual = interpretador.pilhaEscoposExecucao.topoDaPilha();
    const idExpressao = gerarIdExpressaoBinaria(expressao);
    const chaveEsquerda = `${idExpressao}_esquerda`;

    // Verifica se já avaliamos o lado esquerdo
    if (escopoAtual.espacoMemoria.resolucoesChamadas.hasOwnProperty(chaveEsquerda)) {
        // Lado esquerdo já foi avaliado, agora avaliar o lado direito
        const esquerda = escopoAtual.espacoMemoria.resolucoesChamadas[chaveEsquerda];

        // Avalia o lado direito
        const direita = await interpretador.avaliar(expressao.direita);

        // Limpa o cache do lado esquerdo pois já usamos
        delete escopoAtual.espacoMemoria.resolucoesChamadas[chaveEsquerda];

        return await interpretador.operarBinario(expressao, esquerda, direita);
    } else {
        // Rastreia o número de escopos antes de avaliar o lado esquerdo
        const escoposAntes = interpretador.pilhaEscoposExecucao.elementos();

        // Primeira avaliação - avaliar apenas o lado esquerdo
        const esquerda = await interpretador.avaliar(expressao.esquerda);

        // Armazena o resultado do lado esquerdo
        escopoAtual.espacoMemoria.resolucoesChamadas[chaveEsquerda] = esquerda;

        // Verifica se um novo escopo foi criado durante a avaliação do lado esquerdo
        const escoposDepois = interpretador.pilhaEscoposExecucao.elementos();
        const novoEscopoCriado = escoposDepois > escoposAntes;

        // Se estamos em modo adentrarEscopo e um novo escopo foi aberto,
        // a execução deve pausar aqui para permitir que o usuário adentre na função do lado esquerdo
        // A próxima chamada a visitarExpressaoBinaria irá continuar do lado direito
        if (interpretador.comando === 'adentrarEscopo' && novoEscopoCriado) {
            // Retorna um valor temporário, a avaliação será completada na próxima execução
            return null;
        }

        // Verifica se devemos continuar ou pausar
        // Se pontoDeParadaAtivo foi ativado durante a avaliação do lado esquerdo, devemos retornar
        if (interpretador.pontoDeParadaAtivo) {
            // Retorna um valor temporário, a avaliação será completada na próxima execução
            return null;
        }

        // Se não há pausa e não entramos em novo escopo, continuar com a avaliação do lado direito
        const direita = await interpretador.avaliar(expressao.direita);

        // Limpa o cache já que completamos a avaliação
        delete escopoAtual.espacoMemoria.resolucoesChamadas[chaveEsquerda];

        return await interpretador.operarBinario(expressao, esquerda, direita);
    }
}

/**
 * Se bloco de execução já foi instanciado antes (por exemplo, quando há um ponto de parada e a
 * execução do código é retomada pelo depurador), retoma a execução do bloco do ponto em que havia parado.
 * Se bloco de execução ainda não foi instanciado, empilha declarações na pilha de escopos de execução,
 * cria um novo espacoMemoria e executa as declarações empilhadas.
 * Se depurador comandou uma instrução 'adentrar-escopo', execução do bloco não ocorre, mas
 * ponteiros de escopo e execução são atualizados.
 * @param declaracoes Um vetor de declaracoes a ser executado.
 * @param espacoMemoria O espacoMemoria de execução quando houver, como parâmetros, argumentos, etc.
 */
export async function executarBloco(
    interpretador: InterpretadorComDepuracaoInterface,
    declaracoes: Declaracao[],
    espacoMemoria?: EspacoMemoria
): Promise<any> {
    // Se o escopo atual não é o último.
    if (interpretador.escopoAtual < interpretador.pilhaEscoposExecucao.elementos() - 1) {
        interpretador.escopoAtual++;
        const proximoEscopo = interpretador.pilhaEscoposExecucao.naPosicao(
            interpretador.escopoAtual
        );
        let retornoExecucao: ResultadoParcialInterpretadorInterface;

        // Sempre executa a próxima instrução, mesmo que haja ponto de parada.
        retornoExecucao = await interpretador.executar(
            proximoEscopo.declaracoes[proximoEscopo.declaracaoAtual]
        );
        proximoEscopo.declaracaoAtual++;

        for (
            ;
            !(retornoExecucao instanceof Quebra || (retornoExecucao && retornoExecucao.valorRetornado instanceof Quebra)) &&
            proximoEscopo.declaracaoAtual < proximoEscopo.declaracoes.length;
            proximoEscopo.declaracaoAtual++
        ) {
            const declaracaoAtual = proximoEscopo.declaracoes[proximoEscopo.declaracaoAtual];
            interpretador.linhaDeclaracaoAtual = declaracaoAtual.linha;
            interpretador.hashArquivoDeclaracaoAtual = declaracaoAtual.hashArquivo;
            interpretador.pontoDeParadaAtivo = verificarPontoParada(interpretador, declaracaoAtual);

            if (interpretador.pontoDeParadaAtivo) {
                interpretador.avisoPontoParadaAtivado();
                break;
            }

            retornoExecucao = await interpretador.executar(declaracaoAtual);

            // Um ponto de parada ativo pode ter vindo de um escopo mais interno.
            // Por isso verificamos outra parada aqui para evitar que
            // `interpretador.declaracaoAtual` seja incrementado.
            if (interpretador.pontoDeParadaAtivo) {
                interpretador.avisoPontoParadaAtivado();
                break;
            }
        }

        interpretador.pilhaEscoposExecucao.removerUltimo();
        interpretador.escopoAtual--;
        return retornoExecucao;
    } else {
        abrirNovoBlocoEscopo(
            interpretador,
            declaracoes,
            espacoMemoria,
            interpretador.proximoEscopo || 'outro'
        );
        const ultimoEscopo = interpretador.pilhaEscoposExecucao.topoDaPilha();
        if (interpretador.idChamadaAtual) {
            ultimoEscopo.idChamada = interpretador.idChamadaAtual;
            interpretador.idChamadaAtual = undefined;
        }
        interpretador.proximoEscopo = undefined;
        ultimoEscopo.estadoTente = interpretador.proximoEstadoTente;
        interpretador.proximoEstadoTente = undefined;

        if (interpretador.comando !== 'adentrarEscopo') {
            return await executarUltimoEscopo(interpretador);
        }
    }
}

function descartarEscopoPorRetornoFuncao(interpretador: InterpretadorComDepuracaoInterface) {
    let ultimoEscopo = interpretador.pilhaEscoposExecucao.topoDaPilha();
    while (ultimoEscopo.tipo !== 'funcao') {
        interpretador.pilhaEscoposExecucao.removerUltimo();
        const escopoAnterior = interpretador.pilhaEscoposExecucao.topoDaPilha();
        escopoAnterior.espacoMemoria.resolucoesChamadas = Object.assign(
            escopoAnterior.espacoMemoria.resolucoesChamadas,
            ultimoEscopo.espacoMemoria.resolucoesChamadas
        );
        interpretador.escopoAtual--;
        ultimoEscopo = interpretador.pilhaEscoposExecucao.topoDaPilha();
    }

    interpretador.pilhaEscoposExecucao.removerUltimo();
    const escopoAnterior = interpretador.pilhaEscoposExecucao.topoDaPilha();
    escopoAnterior.espacoMemoria.resolucoesChamadas = Object.assign(
        escopoAnterior.espacoMemoria.resolucoesChamadas,
        ultimoEscopo.espacoMemoria.resolucoesChamadas
    );
    interpretador.escopoAtual--;
}

async function executarUmPassoNoEscopo(interpretador: InterpretadorComDepuracaoInterface) {
    const ultimoEscopo = interpretador.pilhaEscoposExecucao.topoDaPilha();
    // Rastreia quantos escopos existem antes da execução para detectar entrada em novo escopo
    const escoposAntes = interpretador.pilhaEscoposExecucao.elementos();

    let retornoExecucao: any;
    if (interpretador.passos > 0) {
        interpretador.passos--;

        // Executa a declaração atual
        const declaracaoAtual = ultimoEscopo.declaracoes[ultimoEscopo.declaracaoAtual];
        try {
            retornoExecucao = await interpretador.executar(declaracaoAtual);
        } catch (erro: any) {
            while (interpretador.pilhaEscoposExecucao.elementos() > escoposAntes) {
                descartarEscopoDoTopo(interpretador);
            }
            await encerrarEscopos(interpretador, { erro: { valor: erro } });
            if (interpretador.pilhaEscoposExecucao.elementos() === 1) {
                interpretador.finalizacaoDaExecucao();
            }
            return undefined;
        }

        const quebra = obterQuebra(retornoExecucao);
        if (
            quebra &&
            interpretador.pilhaEscoposExecucao.elementos() === escoposAntes &&
            quebraAtravessaTente(interpretador, quebra)
        ) {
            await encerrarEscopos(interpretador, { resultado: retornoExecucao });
            return retornoExecucao;
        }

        // Verifica se entramos em um novo escopo durante a execução
        const escoposDepois = interpretador.pilhaEscoposExecucao.elementos();
        const entroEmNovoEscopo = escoposDepois > escoposAntes;

        // Não incrementa se:
        // - Há um ponto de parada ativo (de escopo interno)
        // - Estamos em um laço de repetição (o laço gerencia a iteração)
        // - Entramos em um novo escopo (precisamos executar o novo escopo antes de avançar)
        if (
            !interpretador.pontoDeParadaAtivo &&
            !ultimoEscopo.emLacoRepeticao &&
            !entroEmNovoEscopo
        ) {
            ultimoEscopo.declaracaoAtual++;
        }

        // Após executar e avançar, verifica se há ponto de parada na PRÓXIMA declaração
        if (
            !interpretador.pontoDeParadaAtivo &&
            ultimoEscopo.declaracaoAtual < ultimoEscopo.declaracoes.length
        ) {
            const proximaDeclaracao = ultimoEscopo.declaracoes[ultimoEscopo.declaracaoAtual];
            interpretador.linhaDeclaracaoAtual = proximaDeclaracao.linha;
            interpretador.hashArquivoDeclaracaoAtual = proximaDeclaracao.hashArquivo;
            interpretador.pontoDeParadaAtivo = verificarPontoParada(
                interpretador,
                proximaDeclaracao
            );

            if (interpretador.pontoDeParadaAtivo) {
                interpretador.avisoPontoParadaAtivado();
            }
        }

        if (
            ultimoEscopo.declaracaoAtual >= ultimoEscopo.declaracoes.length ||
            ultimoEscopo.finalizado
        ) {
            if (retornoExecucao instanceof RetornoQuebra) {
                descartarEscopoPorRetornoFuncao(interpretador);
            } else {
                await encerrarEscopos(interpretador, { resultado: undefined });
            }
        }

        if (interpretador.pilhaEscoposExecucao.elementos() === 1) {
            interpretador.finalizacaoDaExecucao();
        }
    }

    return retornoExecucao;
}

/**
 * Continua a interpretação parcial do último ponto em que parou.
 * Pode ser tanto o começo da execução inteira, ou pós comando do depurador
 * quando há um ponto de parada.
 * @param manterEspacoMemoria Se verdadeiro, junta elementos do último escopo com o escopo
 *                       imediatamente abaixo.
 * @param naoVerificarPrimeiraExecucao Booleano que pede ao Interpretador para não
 *                                     verificar o ponto de parada na primeira execução.
 *                                     Normalmente usado pelo Servidor de Depuração para continuar uma linha.
 * @returns Um objeto de retorno, com erros encontrados se houverem.
 */
export async function executarUltimoEscopoComandoContinuar(
    interpretador: InterpretadorComDepuracaoInterface,
    manterEspacoMemoria = false,
    naoVerificarPrimeiraExecucao = false,
    tipoEscopoFilhoConcluido: TipoEscopoExecucao | undefined = undefined,
    saidaEscopoFilho: SaidaBloco | undefined = undefined
): Promise<any> {
    const ultimoEscopo = interpretador.pilhaEscoposExecucao.topoDaPilha();
    let quebraEscopoFilho: any = undefined;

    // Se um bloco interno (não uma função) acabou de ser concluído, a declaração atual
    // deste escopo é a que abriu esse bloco. Ela não pode simplesmente ser executada de novo:
    // - `se`, `escolha`, `tente` e blocos já executaram o seu corpo, então são pulados;
    // - `para` e `fazer` continuam o laço sem reiniciá-lo.
    // Se o bloco terminou por uma quebra, ela encerra o laço ou este escopo.
    // Chamadas de função são reexecutadas, já que seus resultados ficam em cache.
    if (
        tipoEscopoFilhoConcluido !== undefined &&
        tipoEscopoFilhoConcluido !== 'funcao' &&
        ultimoEscopo.declaracaoAtual < ultimoEscopo.declaracoes.length
    ) {
        const declaracaoEmAndamento = ultimoEscopo.declaracoes[ultimoEscopo.declaracaoAtual];
        const quebra = obterQuebra(saidaEscopoFilho?.resultado);
        if (
            declaracaoEmAndamento instanceof Se ||
            declaracaoEmAndamento instanceof Escolha ||
            declaracaoEmAndamento instanceof Bloco ||
            declaracaoEmAndamento instanceof Tente
        ) {
            ultimoEscopo.declaracaoAtual++;
            naoVerificarPrimeiraExecucao = false;
            if (!(declaracaoEmAndamento instanceof Escolha && quebra instanceof SustarQuebra)) {
                quebraEscopoFilho = quebra && saidaEscopoFilho.resultado;
            }
        } else if (ehLacoRepeticao(declaracaoEmAndamento)) {
            if (quebra && !(quebra instanceof ContinuarQuebra)) {
                ultimoEscopo.declaracaoAtual++;
                ultimoEscopo.emLacoRepeticao = false;
                naoVerificarPrimeiraExecucao = false;
                if (quebra instanceof RetornoQuebra) {
                    quebraEscopoFilho = saidaEscopoFilho.resultado;
                }
            } else {
                await prepararRetomadaLaco(
                    interpretador,
                    declaracaoEmAndamento,
                    quebra instanceof ContinuarQuebra
                );
            }
        }
    }

    // O escopo de nível superior fica logo acima do escopo global.
    const ehEscopoRaiz = interpretador.pilhaEscoposExecucao.elementos() <= 2;
    let retornoExecucao: ResultadoParcialInterpretadorInterface = quebraEscopoFilho;

    try {
        if (saidaEscopoFilho?.erro) {
            throw saidaEscopoFilho.erro.valor;
        }

        for (
            ;
            !(retornoExecucao instanceof Quebra || (retornoExecucao && retornoExecucao.valorRetornado instanceof Quebra)) &&
            ultimoEscopo.declaracaoAtual < ultimoEscopo.declaracoes.length;
            ultimoEscopo.declaracaoAtual++
        ) {
            const declaracaoAtual = ultimoEscopo.declaracoes[ultimoEscopo.declaracaoAtual];
            interpretador.linhaDeclaracaoAtual = declaracaoAtual.linha;
            interpretador.hashArquivoDeclaracaoAtual = declaracaoAtual.hashArquivo;

            if (naoVerificarPrimeiraExecucao) {
                naoVerificarPrimeiraExecucao = false;
            } else {
                interpretador.pontoDeParadaAtivo = verificarPontoParada(
                    interpretador,
                    declaracaoAtual
                );

                if (interpretador.pontoDeParadaAtivo) {
                    interpretador.avisoPontoParadaAtivado();
                    break;
                }
            }

            retornoExecucao = await interpretador.executar(declaracaoAtual);

            // Um ponto de parada ativo pode ter vindo de um escopo mais interno.
            // Por isso verificamos outra parada aqui para evitar que
            // `interpretador.declaracaoAtual` seja incrementado.
            if (interpretador.pontoDeParadaAtivo) {
                interpretador.avisoPontoParadaAtivado();
                break;
            }
        }

        return retornoExecucao;
    } catch (erro: any) {
        const declaracaoAtual = ultimoEscopo.declaracoes[
            ultimoEscopo.declaracaoAtual
        ];

        interpretador.registrarErro(
            erro,
            declaracaoAtual?.linha ?? -1,
            declaracaoAtual?.hashArquivo ?? -1,
            ehEscopoRaiz
        );

        // Dentro de `tente`, o erro é relançado para que `pegue` o capture.
        // Fora do escopo raiz, o erro é propagado para interromper a execução.
        if (interpretador.emDeclaracaoTente || !ehEscopoRaiz) {
            throw erro;
        }
    } finally {
        if (!interpretador.pontoDeParadaAtivo && interpretador.comando !== 'adentrarEscopo') {
            interpretador.pilhaEscoposExecucao.removerUltimo();
            const escopoAnterior = interpretador.pilhaEscoposExecucao.topoDaPilha();
            escopoAnterior.espacoMemoria.resolucoesChamadas = Object.assign(
                escopoAnterior.espacoMemoria.resolucoesChamadas,
                ultimoEscopo.espacoMemoria.resolucoesChamadas
            );

            if (manterEspacoMemoria) {
                escopoAnterior.espacoMemoria.valores = Object.assign(
                    escopoAnterior.espacoMemoria.valores,
                    ultimoEscopo.espacoMemoria.valores
                );
            }
            interpretador.escopoAtual--;
        }

        if (interpretador.pilhaEscoposExecucao.elementos() === 1) {
            interpretador.finalizacaoDaExecucao();
        }
    }
}

/**
 * Continua a interpretação, conforme comando do depurador.
 * Quando um ponto de parada é ativado, a pilha de execução do TypeScript é perdida.
 * Esse método cria uma nova pilha de execução do lado do JS, começando do último elemento executado do
 * primeiro escopo, subindo até o último elemento executado do último escopo.
 * Se entre escopos houver ponto de parada ativo, a execução é suspensa até o próximo comando
 * do desenvolvedor.
 * @see executarUltimoEscopo
 */
export async function instrucaoContinuarInterpretacao(
    interpretador: InterpretadorComDepuracaoInterface,
    escopo = 1
): Promise<any> {
    let tipoEscopoFilhoConcluido: TipoEscopoExecucao | undefined = undefined;
    let saidaEscopoFilho: SaidaBloco | undefined = undefined;
    if (escopo < interpretador.escopoAtual) {
        const escopoFilho = interpretador.pilhaEscoposExecucao.naPosicao(escopo + 1);
        tipoEscopoFilhoConcluido = escopoFilho?.tipo;
        try {
            saidaEscopoFilho = {
                resultado: await instrucaoContinuarInterpretacao(interpretador, escopo + 1),
            };
        } catch (erro: any) {
            saidaEscopoFilho = { erro: { valor: erro } };
        }

        if (escopoFilho?.estadoTente && !interpretador.pontoDeParadaAtivo) {
            saidaEscopoFilho = await continuarTente(
                interpretador,
                escopoFilho.estadoTente,
                saidaEscopoFilho
            );
            if (!saidaEscopoFilho) return;
        }
    }

    if (interpretador.pontoDeParadaAtivo) {
        return;
    }

    sincronizarEmDeclaracaoTente(interpretador);
    return await executarUltimoEscopoComandoContinuar(
        interpretador,
        false,
        true,
        tipoEscopoFilhoConcluido,
        saidaEscopoFilho
    );
}

/**
 * Interpreta apenas uma instrução a partir do ponto de parada ativo, conforme comando do depurador.
 * Esse método cria uma nova pilha de execução do lado do JS, começando do último elemento executado do
 * primeiro escopo, subindo até o último elemento executado do último escopo.
 * @param escopo Indica o escopo a ser visitado. Usado para construir uma pilha de chamadas do lado JS.
 */
export async function instrucaoPasso(
    interpretador: InterpretadorComDepuracaoInterface,
    escopo = 1
) {
    // Limpa o ponto de parada para permitir a execução
    interpretador.pontoDeParadaAtivo = false;

    // Define comando como 'proximo' se não estiver definido (ex: chamado diretamente por instrucaoPasso)
    // Preserva se já estiver definido (ex: 'adentrarEscopo' definido por adentrarEscopo())
    if (!interpretador.comando) {
        interpretador.comando = 'proximo';
    }
    interpretador.passos = 1;
    const escopoVisitado = interpretador.pilhaEscoposExecucao.naPosicao(escopo);

    if (escopo < interpretador.escopoAtual) {
        await instrucaoPasso(interpretador, escopo + 1);
    } else {
        if (
            escopoVisitado.declaracaoAtual >= escopoVisitado.declaracoes.length ||
            escopoVisitado.finalizado
        ) {
            if (escopoVisitado.estadoTente) {
                await encerrarEscopos(interpretador, { resultado: undefined });
            } else {
                interpretador.pilhaEscoposExecucao.removerUltimo();
            }
        }

        sincronizarEmDeclaracaoTente(interpretador);

        if (interpretador.pilhaEscoposExecucao.elementos() === 1) {
            return interpretador.finalizacaoDaExecucao();
        }

        await executarUmPassoNoEscopo(interpretador);
    }
}

/**
 * Interpreta restante do bloco de execução em que o ponto de parada está, conforme comando do depurador.
 * Se houver outros pontos de parada no mesmo escopo à frente da instrução atual, todos são ignorados.
 */
export async function instrucaoProximoESair(interpretador: InterpretadorComDepuracaoInterface) {
    const escoposAntes = interpretador.pilhaEscoposExecucao.elementos();
    const { estadoTente, tipo } = interpretador.pilhaEscoposExecucao.topoDaPilha();
    sincronizarEmDeclaracaoTente(interpretador);

    let saida: SaidaBloco;
    try {
        saida = { resultado: await executarUltimoEscopoComandoContinuar(interpretador, false, true) };
    } catch (erro: any) {
        saida = { erro: { valor: erro } };
    }

    if (
        interpretador.pontoDeParadaAtivo ||
        interpretador.pilhaEscoposExecucao.elementos() === 1 ||
        // A chamada é reexecutada, e encontra o seu resultado.
        (tipo === 'funcao' && !saida.erro)
    ) {
        return;
    }

    // O escopo concluído já foi removido; volta à pilha para que `encerrarEscopos` trate a saída.
    if (interpretador.pilhaEscoposExecucao.elementos() < escoposAntes) {
        abrirNovoBlocoEscopo(interpretador, [], undefined, tipo);
        interpretador.pilhaEscoposExecucao.topoDaPilha().estadoTente = estadoTente;
    }

    await encerrarEscopos(interpretador, saida);
    if (interpretador.pilhaEscoposExecucao.elementos() === 1) {
        interpretador.finalizacaoDaExecucao();
    }
}

export function abrirNovoBlocoEscopo(
    interpretador: InterpretadorComDepuracaoInterface,
    declaracoes: Declaracao[],
    espacoMemoria?: EspacoMemoria,
    tipoEscopo: TipoEscopoExecucao = 'outro'
) {
    const escopoExecucao: EscopoExecucaoInterface = {
        declaracoes: declaracoes,
        declaracaoAtual: 0,
        espacoMemoria: espacoMemoria || new EspacoMemoria(),
        finalizado: false,
        tipo: tipoEscopo,
        emLacoRepeticao: false,
    };
    interpretador.pilhaEscoposExecucao.empilhar(escopoExecucao);
    interpretador.escopoAtual++;
}

/**
 * No interpretador com depuração, este método é dividido em dois outros métodos privados:
 * - `executarUmPassoNoEscopo`, que executa apenas uma instrução e nada mais;
 * - `executarUltimoEscopoComandoContinuar`, que é a execução trivial de um escopo inteiro,
 *      ou com todas as instruções, ou até encontrar um ponto de parada.
 * @param manterespacoMemoria Se verdadeiro, junta elementos do último escopo com o escopo
 *                       imediatamente abaixo.
 * @param naoVerificarPrimeiraExecucao Booleano que pede ao Interpretador para não
 *                                     verificar o ponto de parada na primeira execução.
 *                                     Normalmente usado pelo Servidor de Depuração para continuar uma linha.
 * @returns O retorno da execução.
 */
export async function executarUltimoEscopo(
    interpretador: InterpretadorComDepuracaoInterface,
    manterespacoMemoria = false,
    naoVerificarPrimeiraExecucao = false
): Promise<any> {
    switch (interpretador.comando) {
        case 'adentrarEscopo':
        case 'proximo':
            if (!interpretador.executandoChamada) {
                return executarUmPassoNoEscopo(interpretador);
            }

            return executarUltimoEscopoComandoContinuar(
                interpretador,
                manterespacoMemoria,
                naoVerificarPrimeiraExecucao
            );

        default:
            return executarUltimoEscopoComandoContinuar(
                interpretador,
                manterespacoMemoria,
                naoVerificarPrimeiraExecucao
            );
    }
}

/**
 * Obtém o valor de uma variável por nome.
 * Em versões anteriores, o mecanismo de avaliação fazia toda a avaliação tradicional,
 * passando por Lexador, Avaliador Sintático e Interpretador.
 * Isso tem sua cota de problemas, sobretudo porque a avaliação insere e descarta escopos,
 * entrando em condição de corrida com a interpretação com depuração.
 * Método usado principalmente pela [extensão do Visual Studio Code](https://github.com/DesignLiquido/vscode)
 * e pelo mecanismo de depuração remota, implementado em [`delegua-node`](https://github.com/DesignLiquido/delegua-node).
 * @param nome O nome da variável.
 */
export function obterVariavel(
    interpretador: InterpretadorComDepuracaoInterface,
    nome: string
): any {
    const valorOuVariavel = interpretador.pilhaEscoposExecucao.obterValorVariavel({
        lexema: nome,
    } as any) as any;

    if (valorOuVariavel.hasOwnProperty('valor')) {
        return valorOuVariavel;
    }

    return {
        valor: valorOuVariavel,
        tipo: inferirTipoVariavel(valorOuVariavel),
    };
}
