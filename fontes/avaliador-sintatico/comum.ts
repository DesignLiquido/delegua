import {
    Bloco,
    Declaracao,
    Enquanto,
    Escolha,
    Fazer,
    Para,
    ParaCada,
    Retorna,
    Se,
    TendoComo,
    Tente,
} from '../declaracoes';
import { InformacaoElementoSintatico } from '../informacao-elemento-sintatico';
import { AvaliadorSintaticoInterface, PrimitivaInterface, SimboloInterface } from '../interfaces';

function* buscarRetornosEmBloco(construtoBloco: Bloco): Generator<Retorna> {
    if (!construtoBloco?.declaracoes) return;
    for (const declaracao of construtoBloco.declaracoes) {
        if (declaracao?.constructor === Retorna) {
            yield declaracao as Retorna;
        }
    }
}

function* buscarRetornosEmSe(construtoSe: Se): Generator<Retorna> {
    if (construtoSe.caminhoEntao?.constructor === Retorna) {
        yield construtoSe.caminhoEntao as unknown as Retorna;
    } else {
        const blocoEntao: Bloco = construtoSe.caminhoEntao as Bloco;
        for (const declaracao of buscarRetornosEmBloco(blocoEntao)) {
            if (declaracao.constructor === Retorna) {
                yield declaracao;
            }
        }
    }

    if (!construtoSe.caminhoSenao) return;
    switch (construtoSe.caminhoSenao.constructor) {
        case Retorna:
            yield construtoSe.caminhoSenao as unknown as Retorna;
            break;
        case Bloco:
            const blocoSenao: Bloco = construtoSe.caminhoSenao as Bloco;

            for (const declaracao of buscarRetornosEmBloco(blocoSenao)) {
                if (declaracao.constructor === Retorna) {
                    yield declaracao as Retorna;
                }
            }
            break;
        case Se:
            const senaoSe: Se = construtoSe.caminhoSenao as Se;
            for (const declaracao of buscarRetornosEmSe(senaoSe)) {
                if (declaracao.constructor === Retorna) {
                    yield declaracao as Retorna;
                }
            }
            break;
    }
}

/**
 * `numero` e `número` são grafias do mesmo tipo. Ao coletar os tipos de
 * retorno de uma função, ambas não devem contar como tipos distintos.
 * Mantém a grafia que aparece primeiro.
 * @param tipos Conjunto de tipos de retorno encontrados.
 * @returns O mesmo conjunto, com as grafias de número unificadas.
 */
/**
 * `dicionario` e `dicionário` são grafias do mesmo tipo, que pode ainda trazer
 * os tipos da chave e do valor, como em `dicionario<texto, inteiro>` (issue #1507).
 * @param tipo O tipo a verificar.
 * @returns Verdadeiro se o tipo é dicionário, em qualquer das grafias.
 */
export function ehTipoDicionario(tipo: string | undefined | null): boolean {
    if (!tipo) return false;
    return (
        tipo === 'dicionário' ||
        tipo === 'dicionario' ||
        tipo.startsWith('dicionário<') ||
        tipo.startsWith('dicionario<')
    );
}

export function unificarGrafiasNumero(tipos: Set<string>): Set<string> {
    if (tipos.has('numero') && tipos.has('número')) {
        const primeira = Array.from(tipos).find((t) => t === 'numero' || t === 'número');
        tipos.delete(primeira === 'numero' ? 'número' : 'numero');
    }
    return tipos;
}

const tiposNumericos = ['número', 'numero', 'inteiro', 'real', 'longo'];

/**
 * Tipos de retorno a comparar com o tipo declarado de uma função. Quando o tipo declarado
 * é numérico (`número`, `inteiro`, `real` ou `longo`), todos os tipos numéricos dos
 * retornos contam como um só, porque são representados como números primitivos e são
 * intercambiáveis, como na validação de argumentos. Assim, `retorna 0` (literal `número`)
 * e `retorna resultado` (variável `inteiro`) podem coexistir numa função `: inteiro`.
 * @param tipos Os tipos dos retornos, já com as grafias de número unificadas.
 * @param tipoRetorno O tipo de retorno declarado da função.
 * @returns Um novo conjunto, com os tipos numéricos reduzidos a `tipoRetorno`.
 */
export function unificarTiposNumericosDeRetorno(tipos: Set<string>, tipoRetorno: string): Set<string> {
    if (!tiposNumericos.includes(tipoRetorno)) {
        return new Set(tipos);
    }
    const unificados = new Set<string>();
    for (const tipo of tipos) {
        unificados.add(tiposNumericos.includes(tipo) ? tipoRetorno : tipo);
    }
    return unificados;
}

export function buscarRetornos(declaracao: Declaracao): Retorna[] {
    let retornasEncontrados: Retorna[] = [];
    switch (declaracao.constructor) {
        case Retorna:
            retornasEncontrados.push(declaracao as Retorna);
            break;
        case Se:
            for (const retorna of buscarRetornosEmSe(declaracao as Se)) {
                retornasEncontrados.push(retorna);
            }
            break;
        default:
            break;
    }

    return retornasEncontrados;
}

/**
 * Obtém as declarações dos blocos internos de uma declaração (corpos de laços, caminhos de
 * `se`, `escolha` e `tente`). Corpos de funções e classes internas não fazem parte.
 */
function declaracoesInternas(declaracao: Declaracao): Declaracao[] {
    switch (declaracao?.constructor) {
        case Bloco:
            return (declaracao as Bloco).declaracoes;
        case Se: {
            const se = declaracao as Se;
            return [
                se.caminhoEntao,
                ...(se.caminhosSeSenao || []).map((c: any) => c.caminho),
                se.caminhoSenao as Declaracao,
            ];
        }
        case Para:
            return [(declaracao as Para).corpo];
        case ParaCada:
            return [(declaracao as ParaCada).corpo];
        case Enquanto:
            return [(declaracao as Enquanto).corpo];
        case Fazer:
            return [(declaracao as Fazer).caminhoFazer];
        case TendoComo:
            return [(declaracao as TendoComo).corpo];
        case Escolha: {
            const escolha = declaracao as Escolha;
            return [...escolha.caminhos, escolha.caminhoPadrao].flatMap(
                (caminho) => caminho?.declaracoes || []
            );
        }
        case Tente: {
            const tente = declaracao as Tente;
            return [
                ...tente.caminhoTente,
                ...tente.caminhoPegue.flatMap((bloco) => bloco.corpo),
                ...(tente.caminhoSenao || []),
                ...(tente.caminhoFinalmente || []),
            ];
        }
        default:
            return [];
    }
}

/**
 * Verifica se há algum `retorna` com valor, em qualquer profundidade.
 * @param declaracoes As declarações do corpo de uma função.
 * @returns Verdadeiro se a função pode retornar um valor.
 */
export function temRetornoComValor(declaracoes: Declaracao[]): boolean {
    return (declaracoes || []).some((declaracao) => {
        if (declaracao?.constructor === Retorna) {
            const valor = (declaracao as Retorna).valor;
            return valor !== null && valor !== undefined;
        }
        return temRetornoComValor(declaracoesInternas(declaracao));
    });
}

/**
 * Infere o tipo de retorno de uma função sem tipo explícito. Se os tipos encontrados não o
 * determinam, é `qualquer` se a função tem algum `retorna` com valor (por exemplo, dentro de
 * `tente` ou de um laço), ou `vazio` se não tem.
 * @param tiposRetornos Os tipos encontrados por `buscarRetornos`, sem `qualquer`.
 * @param corpo O corpo da função.
 * @returns O tipo inferido.
 */
export function inferirTipoRetorno(tiposRetornos: Set<string>, corpo: Declaracao[]): string {
    const primeiroTipo = tiposRetornos.values().next().value;
    if (primeiroTipo && primeiroTipo !== 'vazio') {
        return primeiroTipo;
    }
    return temRetornoComValor(corpo) ? 'qualquer' : 'vazio';
}

export function logicaDescobertaRetornoFuncao(
    avaliadorSintatico: AvaliadorSintaticoInterface<SimboloInterface, Declaracao>,
    declaracoesDaFuncao: Declaracao[],
    tipoRetorno: string,
    definicaoExplicitaDeTipo: boolean,
    simboloParaErros: SimboloInterface
): string {
    let expressoesRetorna: Retorna[] = [];
    for (const declaracao of declaracoesDaFuncao) {
        expressoesRetorna = expressoesRetorna.concat(buscarRetornos(declaracao));
    }

    if (tipoRetorno === 'vazio' && expressoesRetorna.length > 0) {
        // Filtra retornos que têm tipo conhecido e diferente de 'vazio'.
        // 'qualquer' é excluído pois o tipo não pode ser determinado em tempo de análise sintática.
        const retornosNaoVazios = expressoesRetorna.filter(
            (e) => e.tipo !== 'vazio' && e.tipo !== 'qualquer'
        );
        if (retornosNaoVazios.length > 0) {
            throw avaliadorSintatico.erro(
                retornosNaoVazios[0].simboloChave,
                `Função declara explicitamente 'vazio', mas usa expressão 'retorna' com tipo de retorno diferente de vazio.`
            );
        }
    }

    const tiposRetornos = unificarGrafiasNumero(
        new Set(expressoesRetorna.filter((e) => e.tipo !== 'qualquer').map((e) => e.tipo))
    );
    let retornaChamadoExplicitamente = tiposRetornos.size > 0;
    // Verifica se há retornos com valores (incluindo retornos 'qualquer')
    let temRetornosComValor = expressoesRetorna.some(
        (e) => e.valor !== null && e.valor !== undefined
    );

    if (unificarTiposNumericosDeRetorno(tiposRetornos, tipoRetorno).size > 1 && tipoRetorno !== 'qualquer') {
        let tiposEncontrados = Array.from(tiposRetornos).reduce(
            (acumulador, valor) => (acumulador += valor + ', '),
            ''
        );
        tiposEncontrados = tiposEncontrados.slice(0, -2);
        throw avaliadorSintatico.erro(
            simboloParaErros,
            `Função retorna valores com mais de um tipo. Tipo esperado: ${tipoRetorno}. Tipos encontrados: ${tiposEncontrados}.`
        );
    }

    tiposRetornos.delete('qualquer');

    if (tipoRetorno === 'qualquer') {
        if (tiposRetornos.size > 0) {
            // Se o tipo de retorno é 'qualquer', seja implícito ou explícito,
            // o avaliador sintático pode restringir o tipo baseado nos construtos
            // de retornos encontrados nos blocos internos da função.
            const tipoRetornoDeduzido = tiposRetornos.values().next().value;
            tipoRetorno = tipoRetornoDeduzido;
        } else if (!temRetornosComValor && !definicaoExplicitaDeTipo) {
            // Ou, se não há retornos com valores, e não foi definido um tipo
            // explícito com 'qualquer', o tipo inferido é 'vazio'.
            tipoRetorno = 'vazio';
        }
    }

    return tipoRetorno;
}

export function registrarPrimitiva(
    primitivasConhecidas: {
        [nomeModuloOuClasse: string]: { [nomePrimitiva: string]: InformacaoElementoSintatico };
    },
    tipo: string,
    catalogoPrimitivas: { [nome: string]: PrimitivaInterface }
) {
    primitivasConhecidas[tipo] = {};
    for (const [nomePrimitiva, dadosPrimitiva] of Object.entries(catalogoPrimitivas)) {
        primitivasConhecidas[tipo][nomePrimitiva] = new InformacaoElementoSintatico(
            nomePrimitiva,
            dadosPrimitiva.tipoRetorno,
            true,
            dadosPrimitiva.argumentos
        );
    }
}
