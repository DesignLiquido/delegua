import hrtime from 'browser-process-hrtime';
import { ConstrutoInterface } from '../interfaces/construtos/construto-interface';

import {
    AcessoIndiceVariavel,
    AcessoIntervaloVariavel,
    AcessoMetodo,
    AcessoMetodoOuPropriedade,
    AcessoPropriedade,
    Agrupamento,
    AjudaComoConstruto,
    ArgumentoReferenciaFuncao,
    AtribuicaoMultipla,
    AtribuicaoPorIndice,
    Atribuir,
    Binario,
    Chamada,
    ComentarioComoConstruto,
    ComponenteLinguagem,
    Decorador,
    DefinirValor,
    Dicionario,
    Elvis,
    EnquantoComoConstruto,
    ExpressaoRegular,
    FazerComoConstruto,
    FuncaoConstruto,
    ImportarComoConstruto,
    Isto,
    Leia,
    ListaCompreensao,
    Literal,
    Logico,
    ParaCadaComoConstruto,
    ParaComoConstruto,
    ReferenciaFuncao,
    Separador,
    SeTernario,
    Super,
    TipoDe,
    Tupla,
    TuplaN,
    Unario,
    Variavel,
    Vetor,
} from '../construtos';
import {
    AvaliadorSintaticoInterface,
    CaminhoEscolha,
    CorrecaoImplementacaoInterface,
    MembroInterfaceFaltandoInterface,
    ParametroInterface,
    SimboloInterface,
} from '../interfaces';

import {
    ErroAvaliadorSintatico
} from './erro-avaliador-sintatico';

import {
    Deceto,
    Dupla,
    Noneto,
    Octeto,
    Quarteto,
    Quinteto,
    SeletorTuplas,
    Septeto,
    Sexteto,
    Trio,
} from '../construtos/tuplas';
import {
    Ajuda,
    AssinaturaMetodo,
    BlocoPegue,
    Bloco,
    Classe,
    Comentario,
    Const,
    Continua,
    Declaracao,
    Enquanto,
    Escolha,
    Escreva,
    Expressao,
    Extensao,
    Falhar,
    Fazer,
    FuncaoDeclaracao,
    Importar,
    InterfaceDeclaracao,
    Para,
    ParaCada,
    PropriedadeClasse,
    Retorna,
    Se,
    Sustar,
    TendoComo,
    Tente,
    Var,
    tipoMembroImplicito,
} from '../declaracoes';
import { RetornoAvaliadorSintaticoInterface } from '../interfaces/retornos/retorno-avaliador-sintatico-interface';
import { RetornoLexadorInterface } from '../interfaces/retornos/retorno-lexador-interface';
import { AvaliadorSintaticoBase } from './avaliador-sintatico-base';
import { inferirTipoVariavel, TipoInferencia } from '../inferenciador';
import { PilhaEscopos } from './pilha-escopos';
import { InformacaoEscopo } from './informacao-escopo';
import { InformacaoElementoSintatico } from '../informacao-elemento-sintatico';
import {
    buscarRetornos,
    inferirTipoRetorno,
    ehTipoDicionario,
    registrarPrimitiva,
    unificarGrafiasNumero,
    unificarTiposNumericosDeRetorno,
} from './comum';
import { MontaoTipos } from './montao-tipos';
import { ElementoMontaoTipos } from './elemento-montao-tipos';
import { ClasseDeModulo, ehUmCaractere } from '../interpretador/estruturas';
import {
    ehTipoAnulavel,
    ehTipoEscalarNaoAnulavel,
    removerAnulabilidade,
} from '../interpretador/conversao-tipos';
import { Simbolo } from '../lexador/simbolo';

import tipoDeDadosDelegua from '../tipos-de-dados/delegua';
import tiposDeSimbolos from '../tipos-de-simbolos/delegua';

import primitivasDicionario from '../bibliotecas/primitivas-dicionario';
import primitivasNumero from '../bibliotecas/primitivas-numero';
import primitivasTexto from '../bibliotecas/primitivas-texto';
import primitivasTupla from '../bibliotecas/primitivas-tupla';
import primitivasVetor from '../bibliotecas/primitivas-vetor';

// Será usado para forçar tipagem em construtos e em algumas funções internas.
type TipoDeSimboloDelegua = (typeof tiposDeSimbolos)[keyof typeof tiposDeSimbolos];

// Constante usada em "declaracaoRetorna()"
const simbolosInicioExpressao = new Set([
    tiposDeSimbolos.CHAVE_ESQUERDA,
    tiposDeSimbolos.COLCHETE_ESQUERDO,
    tiposDeSimbolos.FALSO,
    tiposDeSimbolos.FUNCAO,
    tiposDeSimbolos.FUNÇÃO,
    tiposDeSimbolos.IDENTIFICADOR,
    tiposDeSimbolos.ISTO,
    tiposDeSimbolos.NAO,
    tiposDeSimbolos.NEGACAO,
    tiposDeSimbolos.NUMERO,
    tiposDeSimbolos.NULO,
    tiposDeSimbolos.PARENTESE_ESQUERDO,
    tiposDeSimbolos.SUPER,
    tiposDeSimbolos.TEXTO,
    tiposDeSimbolos.VERDADEIRO,
    tiposDeSimbolos.ADICAO,
    tiposDeSimbolos.SUBTRACAO,
    tiposDeSimbolos.INCREMENTAR,
    tiposDeSimbolos.DECREMENTAR,
    tiposDeSimbolos.BIT_NOT,
    tiposDeSimbolos.NÚMERO,
    tiposDeSimbolos.TIPO,
    tiposDeSimbolos.LEIA,
    tiposDeSimbolos.IMPORTAR,
    tiposDeSimbolos.EXPRESSAO_REGULAR
]);

/**
 * O avaliador sintático (_Parser_) é responsável por transformar os símbolos do Lexador em estruturas de alto nível.
 * Essas estruturas de alto nível são as partes que executam lógica de programação de fato.
 * Há dois grupos de estruturas de alto nível: Construtos e Declarações.
 *
 * Construtos não existem por si só: cada construto precisa estar dentro de uma declaração para ser
 * aceito pela próxima etapa, como tradução, interpretação, análise semântica, etc.
 *
 * Este é o avaliador sintático de Delégua que, assim como todos os demais dialetos baseados
 * neste núcleo, são uma derivação do avaliador sintático base. Aqui estão implementadas várias mecânicas
 * a mais relacionadas a tipagem e registros de bibliotecas externas:
 *
 * - `tiposDeFerramentasExternas` é utilizada em [Liquido](https://github.com/DesignLiquido/liquido)
 * para registro de tipos exclusivos de Liquido, como classes de requisição e resposta;
 * - `primitivasConhecidas` é utilizada aqui para registro de métodos relacionados a tipos, e também
 * para as bibliotecas externas de Delégua registrarem suas respectivas resoluções de tipos;
 * - `montaoTipos` é uma implementação de montão muito semelhante ao montão do interpretador, para
 * tipos complexos com N níveis de profundidade, como dicionários e objetos.
 */
export class AvaliadorSintatico
    extends AvaliadorSintaticoBase
    implements AvaliadorSintaticoInterface<SimboloInterface, Declaracao>
{
    pilhaDecoradores: Decorador[] = [];
    simbolos: SimboloInterface[] = [];
    erros: ErroAvaliadorSintatico[] = [];
    tiposDefinidosEmCodigo: { [nomeTipo: string]: Declaracao } = {};
    interfacesDeclaradas: { [nomeInterface: string]: InterfaceDeclaracao } = {};
    /**
     * Tipos de retorno declarados das funções e métodos em análise, do mais
     * externo ao mais interno. Usado por `retorna { campo: valor }`.
     */
    protected pilhaTiposRetorno: string[] = [];
    tiposDefinidosPorBibliotecas: {
        [nomeTipo: string]: ClasseDeModulo;
    } = {};
    pilhaEscopos: PilhaEscopos;
    tiposDeFerramentasExternas: { [nomeFerramenta: string]: { [nomeTipo: string]: string } } = {};
    primitivasConhecidas: {
        [nomeModuloOuClasse: string]: { [nomePrimitiva: string]: InformacaoElementoSintatico };
    } = {};
    montaoTipos: MontaoTipos;

    hashArquivo: number;
    atual: number;
    blocos: number;
    performance: boolean;
    superclasseAtual: string | undefined;
    metodosClasseAtualEmAnalise: FuncaoDeclaracao[] | undefined;
    /** Nome da classe cujo corpo está em análise. */
    protected nomeClasseAtualEmAnalise: string | undefined;
    propriedadesClasseAtualEmAnalise: PropriedadeClasse[] | undefined;
    intuirTipoQualquerParaIdentificadores: boolean;
    emAjuda: boolean;
    /**
     * Escopo com os parâmetros da última lista de parâmetros analisada. É
     * aplicado ao próximo escopo de bloco, o corpo da função ou do método, de
     * modo que os tipos dos parâmetros não vazem para o escopo externo
     * (issue #1508). Assinaturas sem corpo descartam este escopo.
     */
    protected escopoParametrosPendente: InformacaoEscopo | undefined;

    constructor(performance = false) {
        super();
        this.hashArquivo = 0;
        this.atual = 0;
        this.blocos = 0;
        this.erros = [];
        this.performance = performance;
        this.tiposDefinidosEmCodigo = {};
        this.interfacesDeclaradas = {};
        this.tiposDeFerramentasExternas = {};
        this.primitivasConhecidas = {};
        this.pilhaEscopos = new PilhaEscopos();
        this.montaoTipos = new MontaoTipos();
        this.intuirTipoQualquerParaIdentificadores = false;
        this.emAjuda = false;

        registrarPrimitiva(this.primitivasConhecidas, 'dicionário', primitivasDicionario);
        registrarPrimitiva(this.primitivasConhecidas, 'número', primitivasNumero);
        registrarPrimitiva(this.primitivasConhecidas, 'texto', primitivasTexto);
        registrarPrimitiva(this.primitivasConhecidas, 'tupla', primitivasTupla);
        registrarPrimitiva(this.primitivasConhecidas, 'vetor', primitivasVetor);
    }

    /**
     * Analisa uma anotação de tipo a partir do símbolo atual. Por convenção, ao
     * final o símbolo atual é o último símbolo da anotação.
     * Aceita tipos elementares, classes, interfaces, vetores de qualquer
     * profundidade (`inteiro[][]`), `funcao<...>` e `dicionario<chave, valor>` (issue #1507).
     * @returns {string} O tipo, como texto (ex.: `dicionario<texto, inteiro[]>`).
     */
    protected verificarDefinicaoTipoAtual(): string {
        const tipo = this.analisarAnotacaoTipo();
        this.atual--;
        return tipo;
    }

    /**
     * Analisa uma anotação de tipo, consumindo todos os seus símbolos.
     * @returns {string} O tipo, como texto.
     */
    protected analisarAnotacaoTipo(): string {
        let tipo = this.analisarTipoBaseAnotacao();

        // Tipo anulável no tipo base (`inteiro?`, `lógico?`, `inteiro?[]`, issue #1554).
        if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.INTERROGACAO)) {
            tipo = `${tipo}?`;
        }

        while (this.verificarTipoSimboloAtual(tiposDeSimbolos.COLCHETE_ESQUERDO)) {
            if (!this.verificarTipoProximoSimbolo(tiposDeSimbolos.COLCHETE_DIREITO)) {
                const simboloSeguinte = this.simbolos[this.atual + 1] ?? this.simbolos[this.atual];
                throw this.erro(
                    simboloSeguinte,
                    `Esperado símbolo de fechamento do vetor: ']'. Atual: ${simboloSeguinte.lexema}`
                );
            }

            this.avancarEDevolverAnterior(); // '['
            this.avancarEDevolverAnterior(); // ']'
            tipo = `${tipo}[]`;
        }

        return tipo;
    }

    /**
     * Analisa a parte de uma anotação de tipo antes de eventuais `[]`.
     * @returns {string} O tipo base, como texto.
     */
    private analisarTipoBaseAnotacao(): string {
        const lexemaOriginal = this.simbolos[this.atual].lexema;

        if (lexemaOriginal in this.tiposDefinidosEmCodigo || lexemaOriginal in this.interfacesDeclaradas) {
            this.avancarEDevolverAnterior();
            return lexemaOriginal;
        }

        // `decimal` é sinônimo de `real` como nome de tipo; `real` é o nome
        // preferido e é o único usado internamente a partir daqui.
        const lexemaElementarBruto = lexemaOriginal.toLowerCase();
        const lexemaElementar = lexemaElementarBruto === 'decimal' ? 'real' : lexemaElementarBruto;
        const tipoElementarResolvido = Object.values(tipoDeDadosDelegua).find(
            (tipo) => tipo === lexemaElementar
        );
        this.avancarEDevolverAnterior();

        // Tipos não reconhecidos (ex.: anotações vindas de módulos externos ainda
        // não resolvidos) são mantidos como escritos.
        if (!tipoElementarResolvido) {
            return lexemaOriginal;
        }

        if (
            (tipoElementarResolvido === 'funcao' || tipoElementarResolvido === 'função') &&
            this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.MENOR)
        ) {
            const tiposParametros: string[] = [];
            do {
                tiposParametros.push(this.analisarAnotacaoTipo());
            } while (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.VIRGULA));
            this.consumirFechamentoTipoGenerico(tipoElementarResolvido);

            return `${tipoElementarResolvido}<${tiposParametros.join(', ')}>`;
        }

        if (
            ehTipoDicionario(tipoElementarResolvido) &&
            this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.MENOR)
        ) {
            const tipoChave = this.analisarAnotacaoTipo();
            this.consumir(
                tiposDeSimbolos.VIRGULA,
                "Esperado ',' entre os tipos da chave e do valor do dicionário."
            );
            const tipoValor = this.analisarAnotacaoTipo();
            this.consumirFechamentoTipoGenerico(tipoElementarResolvido);

            return `${tipoElementarResolvido}<${tipoChave}, ${tipoValor}>`;
        }

        return tipoElementarResolvido;
    }

    /**
     * Consome o `>` que fecha um tipo genérico, como `dicionario<texto, inteiro>`.
     * Em tipos aninhados, como `dicionario<texto, dicionario<texto, inteiro>>`, o
     * léxico produz `>>`: este método consome apenas o primeiro `>`, deixando o
     * segundo para o tipo externo.
     * @param {string} nomeTipo O nome do tipo genérico, para a mensagem de erro.
     */
    private consumirFechamentoTipoGenerico(nomeTipo: string): void {
        const simboloAtual = this.simbolos[this.atual];
        if (simboloAtual?.tipo === tiposDeSimbolos.MAIOR_MAIOR) {
            this.simbolos[this.atual] = {
                ...simboloAtual,
                tipo: tiposDeSimbolos.MAIOR,
                lexema: '>',
            } as SimboloInterface;
            return;
        }

        this.consumir(tiposDeSimbolos.MAIOR, `Esperado '>' ao final do tipo '${nomeTipo}'.`);
    }

    protected async construtoAjuda(): Promise<AjudaComoConstruto> {
        const simboloAjuda = this.avancarEDevolverAnterior();

        if (
            this.estaNoFinal() ||
            this.simbolos[this.atual].tipo !== tiposDeSimbolos.PARENTESE_ESQUERDO
        ) {
            return new AjudaComoConstruto(
                simboloAjuda.hashArquivo,
                simboloAjuda.linha,
                undefined,
                false
            );
        }

        this.avancarEDevolverAnterior(); // parêntese esquerdo

        if (this.simbolos[this.atual].tipo === tiposDeSimbolos.PARENTESE_DIREITO) {
            this.avancarEDevolverAnterior();
            return new AjudaComoConstruto(
                simboloAjuda.hashArquivo,
                simboloAjuda.linha,
                undefined,
                true
            );
        }

        const topicoPalavraChave = this.tentarResolverTopicoAjudaPalavraChave();
        if (topicoPalavraChave) {
            this.consumir(
                tiposDeSimbolos.PARENTESE_DIREITO,
                `Esperado parêntese direito após expressão usada como argumento em ajuda(). Atual: ${this.simbolos[this.atual].lexema}.`
            );

            return new AjudaComoConstruto(
                simboloAjuda.hashArquivo,
                simboloAjuda.linha,
                topicoPalavraChave
            );
        }

        this.emAjuda = true;
        const expressaoAjuda = await this.expressao();
        this.emAjuda = false;

        this.consumir(
            tiposDeSimbolos.PARENTESE_DIREITO,
            `Esperado parêntese direito após expressão usada como argumento em ajuda(). Atual: ${this.simbolos[this.atual].lexema}.`
        );

        return new AjudaComoConstruto(simboloAjuda.hashArquivo, simboloAjuda.linha, expressaoAjuda);
    }

    private tentarResolverTopicoAjudaPalavraChave(): Literal | undefined {
        const simboloAtual = this.simbolos[this.atual];

        switch (simboloAtual.tipo) {
            case tiposDeSimbolos.CLASSE: {
                const simboloClasse = this.avancarEDevolverAnterior();
                let topico = 'classe';

                if (this.simbolos[this.atual].tipo === tiposDeSimbolos.ABSTRATO) {
                    this.avancarEDevolverAnterior();
                    topico = 'classe abstrata';
                } else if (this.simbolos[this.atual].tipo === tiposDeSimbolos.ESTRANGEIRA) {
                    this.avancarEDevolverAnterior();
                    topico = 'classe estrangeira';
                }

                return new Literal(this.hashArquivo, Number(simboloClasse.linha), topico, 'texto');
            }

            case tiposDeSimbolos.HERDA:
                this.avancarEDevolverAnterior();
                return new Literal(this.hashArquivo, Number(simboloAtual.linha), 'herda', 'texto');

            case tiposDeSimbolos.MESCLA:
                this.avancarEDevolverAnterior();
                return new Literal(this.hashArquivo, Number(simboloAtual.linha), 'mescla', 'texto');

            case tiposDeSimbolos.EXTENSAO:
                this.avancarEDevolverAnterior();
                return new Literal(
                    this.hashArquivo,
                    Number(simboloAtual.linha),
                    'extensao',
                    'texto'
                );

            case tiposDeSimbolos.ASSERCAO:
                this.avancarEDevolverAnterior();
                return new Literal(
                    this.hashArquivo,
                    Number(simboloAtual.linha),
                    'assercao',
                    'texto'
                );

            default:
                return undefined;
        }
    }

    protected async obterChaveDicionario(): Promise<ConstrutoInterface> {
        switch (this.simbolos[this.atual].tipo) {
            case tiposDeSimbolos.NUMERO:
            case tiposDeSimbolos.TEXTO:
            case tiposDeSimbolos.FALSO:
            case tiposDeSimbolos.VERDADEIRO:
                return await this.primario();
            case tiposDeSimbolos.IDENTIFICADOR:
                const simboloIdentificador: SimboloInterface = this.avancarEDevolverAnterior();
                let tipoOperando: string;
                if (this.ehTipoDefinidoEmCodigo(simboloIdentificador.lexema)) {
                    tipoOperando = simboloIdentificador.lexema;
                } else {
                    tipoOperando = this.pilhaEscopos.obterTipoVariavelPorNome(
                        simboloIdentificador.lexema
                    );
                }

                if (!['numero', 'número', 'texto', 'lógico'].includes(tipoOperando)) {
                    throw this.erro(
                        simboloIdentificador,
                        `Tipo ${tipoOperando} de identificador ${simboloIdentificador.lexema} não é válido como chave de dicionário.`
                    );
                }

                return new Variavel(this.hashArquivo, simboloIdentificador, tipoOperando);
            case tiposDeSimbolos.COLCHETE_ESQUERDO:
                this.avancarEDevolverAnterior();
                if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.PARENTESE_ESQUERDO)) {
                    return await this.construtoTupla();
                }

                throw this.erro(
                    this.simbolos[this.atual],
                    `Esperado parêntese esquerdo após colchete esquerdo para definição de chave de dicionário. Atual: ${this.simbolos[this.atual].tipo}.`
                );
            case tiposDeSimbolos.NULO:
                throw this.erro(this.simbolos[this.atual], "'nulo' não pode ser usado como chave de dicionário.");
            default:
                throw this.erro(
                    this.simbolos[this.atual],
                    `Símbolo ${this.simbolos[this.atual].tipo} inesperado ou inválido como chave de dicionário.`
                );
        }
    }

    protected async construtoDicionario(
        simboloChaveEsquerda: SimboloInterface
    ): Promise<Dicionario> {
        this.avancarEDevolverAnterior();
        const chaves = [];
        const valores = [];

        this.pularComentarios();

        if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.CHAVE_DIREITA)) {
            return new Dicionario(this.hashArquivo, Number(simboloChaveEsquerda.linha), [], []);
        }

        while (!this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.CHAVE_DIREITA)) {
            const chave = await this.obterChaveDicionario();
            this.consumir(tiposDeSimbolos.DOIS_PONTOS, "Esperado ':' entre chave e valor.");
            this.pularComentarios();
            const valor = await this.atribuir();

            chaves.push(chave);
            valores.push(valor);

            this.pularComentarios();

            if (this.simbolos[this.atual].tipo !== tiposDeSimbolos.CHAVE_DIREITA) {
                this.consumir(
                    tiposDeSimbolos.VIRGULA,
                    'Esperado vírgula antes da próxima expressão.'
                );
            }

            this.pularComentarios();
        }

        return new Dicionario(
            this.hashArquivo,
            Number(simboloChaveEsquerda.linha),
            chaves,
            valores
        );
    }

    /**
     * `delegua-node` e a extensão para VSCode precisam que este método seja assíncrono.
     * @returns
     */
    protected async construtoImportar(): Promise<ImportarComoConstruto> {
        this.consumir(tiposDeSimbolos.PARENTESE_ESQUERDO, "Esperado '(' após declaração.");
        const caminho = await this.expressao();
        this.consumir(tiposDeSimbolos.PARENTESE_DIREITO, "Esperado ')' após declaração.");

        return Promise.resolve(new ImportarComoConstruto(caminho as Literal));
    }

    /**
     * Verifica se o símbolo atual é um `++` ou `--` pós-fixado, ou seja, na mesma linha
     * do operando. Um `++` ou `--` em uma nova linha é o início (pré-fixado) da próxima
     * declaração, como em:
     *
     *     x--
     *     --x
     */
    /**
     * Elementos de tuplas não podem ser modificados, nem por atribuição composta
     * (`t[0] += 5`) nem por incremento ou decremento (`t[0]++`) (issue #1501).
     * @param {ConstrutoInterface} alvo O alvo da modificação.
     * @param {SimboloInterface} operador O operador, para a posição do erro.
     */
    protected verificarElementoModificavel(alvo: ConstrutoInterface, operador: SimboloInterface): void {
        if (alvo instanceof AcessoIndiceVariavel && alvo.entidadeChamada.tipo === 'tupla') {
            throw this.erro(
                operador,
                'Não é possível modificar uma tupla. As tuplas são estruturas de dados imutáveis.'
            );
        }
    }

    protected proximoSimboloEIncrementoOuDecrementoPosfixado(): boolean {
        const simboloAtual = this.simbolos[this.atual];
        const simboloAnterior = this.simbolos[this.atual - 1];
        return (
            !!simboloAtual &&
            [tiposDeSimbolos.INCREMENTAR, tiposDeSimbolos.DECREMENTAR].includes(simboloAtual.tipo) &&
            (!simboloAnterior || simboloAnterior.linha === simboloAtual.linha)
        );
    }

    protected ehTuplaComColchetes(): boolean {
        if (!this.verificarTipoSimboloAtual(tiposDeSimbolos.PARENTESE_ESQUERDO)) {
            return false;
        }
        let profundidadeParenteses = 0;
        let profundidadeColchetes = 0;
        let profundidadeChaves = 0;
        let temVirgulaNoTopo = false;
        for (let i = this.atual; i < this.simbolos.length; i++) {
            const tipo = this.simbolos[i].tipo;
            if (tipo === tiposDeSimbolos.PARENTESE_ESQUERDO) {
                profundidadeParenteses++;
            } else if (tipo === tiposDeSimbolos.PARENTESE_DIREITO) {
                profundidadeParenteses--;
                if (profundidadeParenteses === 0) {
                    const proximo = this.simbolos[i + 1];
                    return (
                        temVirgulaNoTopo &&
                        proximo !== undefined &&
                        proximo.tipo === tiposDeSimbolos.COLCHETE_DIREITO
                    );
                }
            } else if (tipo === tiposDeSimbolos.COLCHETE_ESQUERDO) {
                profundidadeColchetes++;
            } else if (tipo === tiposDeSimbolos.COLCHETE_DIREITO) {
                profundidadeColchetes--;
            } else if (tipo === tiposDeSimbolos.CHAVE_ESQUERDA) {
                profundidadeChaves++;
            } else if (tipo === tiposDeSimbolos.CHAVE_DIREITA) {
                profundidadeChaves--;
            } else if (
                tipo === tiposDeSimbolos.VIRGULA &&
                profundidadeParenteses === 1 &&
                profundidadeColchetes === 0 &&
                profundidadeChaves === 0
            ) {
                temVirgulaNoTopo = true;
            }
        }
        return false;
    }

    protected async construtoTupla(): Promise<Tupla> {
        const expressao = await this.expressao();
        const argumentos = [expressao];
        while (this.simbolos[this.atual].tipo === tiposDeSimbolos.VIRGULA) {
            this.avancarEDevolverAnterior();
            argumentos.push(await this.expressao());
        }

        this.consumir(tiposDeSimbolos.PARENTESE_DIREITO, "Esperado ')' após a expressão.");
        this.consumir(tiposDeSimbolos.COLCHETE_DIREITO, "Esperado ']' após a expressão.");
        return new SeletorTuplas(...argumentos) as Tupla;
    }

    protected async enquantoComoConstruto(): Promise<EnquantoComoConstruto> {
        const { condicao, corpo } = await this.logicaComumEnquanto();

        return new EnquantoComoConstruto(condicao, corpo);
    }

    protected async fazerComoConstruto(simboloFazer: SimboloInterface): Promise<ConstrutoInterface> {
        try {
            this.blocos += 1;

            const { caminhoFazer, condicaoEnquanto } = await this.logicaComumFazer();
            return new FazerComoConstruto(
                simboloFazer.hashArquivo,
                Number(simboloFazer.linha),
                caminhoFazer,
                condicaoEnquanto
            );
        } finally {
            this.blocos -= 1;
        }
    }

    protected async paraCadaComoConstrutoVetor(simboloPara: SimboloInterface) {
        const { variavelIteracao, vetor, corpo } = await this.logicaComumParaCadaVetor(simboloPara);

        return new ParaCadaComoConstruto(
            this.hashArquivo,
            Number(simboloPara.linha),
            variavelIteracao,
            vetor,
            corpo
        );
    }

    protected async paraCadaComoConstrutoDicionario(simboloPara: SimboloInterface) {
        const { nomeVariavelChave, nomeVariavelValor, dicionario, corpo } =
            await this.logicaParaCadaDicionario(simboloPara);

        return new ParaCadaComoConstruto(
            this.hashArquivo,
            Number(simboloPara.linha),
            new Dupla(
                new Literal(this.hashArquivo, Number(simboloPara.linha), nomeVariavelChave.lexema),
                new Literal(this.hashArquivo, Number(simboloPara.linha), nomeVariavelValor.lexema)
            ),
            dicionario,
            corpo
        );
    }

    protected async paraCadaComoConstruto(
        simboloPara: SimboloInterface
    ): Promise<ParaCadaComoConstruto> {
        if (this.verificarTipoSimboloAtual(tiposDeSimbolos.IDENTIFICADOR)) {
            return await this.paraCadaComoConstrutoVetor(simboloPara);
        }

        if (this.verificarTipoSimboloAtual(tiposDeSimbolos.CHAVE_ESQUERDA)) {
            return await this.paraCadaComoConstrutoDicionario(simboloPara);
        }

        throw this.erro(
            simboloPara,
            'Identificador de iteração deve ser ou um par chave-valor, ou um nome de variável.'
        );
    }

    protected async paraTradicionalComoConstruto(simboloPara: SimboloInterface) {
        const { inicializador, condicao, incrementar, corpo, comParenteses } =
            await this.logicaComumPara();

        return new ParaComoConstruto(
            simboloPara.hashArquivo,
            simboloPara.linha,
            inicializador as Expressao | Var[] | Const[],
            condicao as ConstrutoInterface,
            incrementar as ConstrutoInterface,
            corpo,
            comParenteses
        );
    }

    /**
     * Método que resolve `para` ou `para cada` como construto.
     */
    protected async paraComoConstruto(
        simboloPara: SimboloInterface
    ): Promise<ParaCadaComoConstruto | ParaComoConstruto> {
        try {
            this.blocos += 1;

            if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.CADA)) {
                return await this.paraCadaComoConstruto(simboloPara);
            }

            return await this.paraTradicionalComoConstruto(simboloPara);
        } finally {
            this.blocos -= 1;
        }
    }

    /**
     * Resolve uma lista de compreensão.
     * @returns {ListaCompreensao} A lista de compreensão resolvida.
     */
    protected async resolverCompreensaoDeLista(
        retornoExpressao: ConstrutoInterface
    ): Promise<ListaCompreensao> {
        this.consumir(tiposDeSimbolos.PARA, "Esperado instrução 'para' após identificador.");
        this.consumir(tiposDeSimbolos.CADA, "Esperado instrução 'cada' após 'para'.");

        const simboloVariavelIteracao = this.consumir(
            tiposDeSimbolos.IDENTIFICADOR,
            "Esperado identificador de variável após 'para cada'."
        );

        if (!this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.DE, tiposDeSimbolos.EM)) {
            throw this.erro(
                this.simbolos[this.atual],
                "Esperado palavras reservadas 'em' ou 'de' após variável de iteração em instrução em lista de compreensão."
            );
        }

        const localizacaoVetor = this.simboloAnterior();
        const vetor = await this.ou();

        let condicao: ConstrutoInterface | Declaracao | null = null;
        if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.SE)) {
            condicao = await this.expressao();
        } else {
            condicao = new Literal(this.hashArquivo, Number(localizacaoVetor.linha), true);
        }

        this.consumir(
            tiposDeSimbolos.COLCHETE_DIREITO,
            'Espero fechamento de colchetes após condição.'
        );

        const tipoVetor = this.resolverTipoIteravel(vetor) || 'qualquer';
        if (!tipoVetor.endsWith('[]') && !['qualquer', 'vetor', 'tupla'].includes(tipoVetor)) {
            throw this.erro(
                localizacaoVetor,
                `Variável ou constante em 'para cada' não é iterável. Tipo resolvido: ${tipoVetor}.`
            );
        }

        const variavelIteracao = new Variavel(this.hashArquivo, simboloVariavelIteracao);

        return new ListaCompreensao(
            Number(this.simbolos[this.atual]),
            this.hashArquivo,
            retornoExpressao,
            vetor,
            new ParaCadaComoConstruto(
                retornoExpressao.hashArquivo,
                retornoExpressao.linha,
                variavelIteracao,
                vetor,
                new Bloco(retornoExpressao.hashArquivo, retornoExpressao.linha, [
                    new Se(
                        condicao,
                        new Bloco(retornoExpressao.hashArquivo, retornoExpressao.linha, [
                            new Retorna(simboloVariavelIteracao, retornoExpressao),
                        ]),
                        [],
                        undefined
                    ),
                ])
            ),
            (retornoExpressao as any).tipo ? `${(retornoExpressao as any).tipo}[]` : 'qualquer[]'
        );
    }

    override async primario(): Promise<ConstrutoInterface> {
        if (this.estaNoFinal()) {
            throw this.erroFimInesperado();
        }

        const simboloAtual = this.simbolos[this.atual];

        let valores = [];

        switch (simboloAtual.tipo) {
            case tiposDeSimbolos.AJUDA:
                return await this.construtoAjuda();

            case tiposDeSimbolos.CHAVE_ESQUERDA:
                return await this.construtoDicionario(simboloAtual);

            case tiposDeSimbolos.COLCHETE_ESQUERDO:
                this.avancarEDevolverAnterior();
                valores = [];

                if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.COLCHETE_DIREITO)) {
                    return new Vetor(
                        this.hashArquivo,
                        simboloAtual.linha,
                        [],
                        'qualquer[]'
                    );
                }

                if (this.ehTuplaComColchetes()) {
                    this.avancarEDevolverAnterior();
                    return this.construtoTupla();
                }

                // Ao resolver a expressão aqui, identificadores dentro da expressão de compreensão
                // de lista serão tratados como 'qualquer', para evitar erros de tipo.
                this.intuirTipoQualquerParaIdentificadores = true;
                const retornoExpressaoOuPrimeiroValor = await this.seTernario();
                this.intuirTipoQualquerParaIdentificadores = false;

                if (this.simbolos[this.atual].tipo === tiposDeSimbolos.PARA) {
                    return await this.resolverCompreensaoDeLista(retornoExpressaoOuPrimeiroValor);
                }

                // Aqui já sabemos que não é uma compreensão de lista.
                valores.push(retornoExpressaoOuPrimeiroValor);

                while (!this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.COLCHETE_DIREITO)) {
                    switch (this.simbolos[this.atual].tipo) {
                        case tiposDeSimbolos.VIRGULA:
                            const simboloVirgula = this.avancarEDevolverAnterior();
                            valores.push(new Separador(simboloVirgula));
                            break;
                        case tiposDeSimbolos.COMENTARIO:
                            const simboloComentario = this.avancarEDevolverAnterior();
                            valores.push(new ComentarioComoConstruto(simboloComentario));
                            break;
                        default:
                            const valor = await this.seTernario();
                            valores.push(valor);
                            break;
                    }
                }

                // Remover comentários, verificar se vírgulas fazem sentido.
                const valoresSemComentarios: ConstrutoInterface[] = valores.filter(
                    (v) => v.constructor !== ComentarioComoConstruto
                );

                let elementoSeparador = false; // O primeiro elemento não pode ser separador.

                for (const elemento of valoresSemComentarios) {
                    const simboloErro = (elemento as any).simbolo || simboloAtual;

                    if (elementoSeparador) {
                        if (elemento.constructor !== Separador) {
                            throw this.erro(
                                simboloErro,
                                'Os itens dos vetores devem ser separados através de uma vírgula.'
                            );
                        }

                        elementoSeparador = false;
                    } else {
                        if (elemento.constructor === Separador) {
                            throw this.erro(
                                simboloErro,
                                'Não podem haver duas vírgulas seguidas em uma definição de vetor, ou definição de vetor começando em vírgula.'
                            );
                        }

                        elementoSeparador = true;
                    }
                }

                const valoresSemSeparadores = valoresSemComentarios.filter(
                    (v) => v.constructor !== Separador
                );

                let tipoVetor: string;

                if (valoresSemSeparadores.length === 0) {
                    tipoVetor = 'qualquer[]';
                } else {
                    const primeiroElemento = valoresSemSeparadores[0];
                    if (primeiroElemento instanceof Vetor) {
                        tipoVetor = primeiroElemento.tipo + '[]';
                    } else {
                        tipoVetor = inferirTipoVariavel(valoresSemSeparadores);
                    }
                }

                return new Vetor(
                    this.hashArquivo,
                    Number(simboloAtual.linha),
                    valores,
                    tipoVetor
                );

            case tiposDeSimbolos.ENQUANTO:
                this.avancarEDevolverAnterior();
                return await this.enquantoComoConstruto();
            case tiposDeSimbolos.EXPRESSAO_REGULAR:
                let valor: string = '';
                let linhaAtual = this.simbolos[this.atual].linha;
                let eParExpressaoRegular =
                    this.simbolos.filter(
                        (l) =>
                            l.linha === linhaAtual && l.tipo === tiposDeSimbolos.EXPRESSAO_REGULAR
                    ).length %
                        2 ===
                    0;
                if (eParExpressaoRegular) {
                    this.avancarEDevolverAnterior();
                    while (!this.verificarTipoSimboloAtual(tiposDeSimbolos.EXPRESSAO_REGULAR)) {
                        valor += this.simbolos[this.atual].lexema || '';
                        this.avancarEDevolverAnterior();
                    }
                    this.avancarEDevolverAnterior();
                    return new ExpressaoRegular(this.hashArquivo, simboloAtual, valor);
                }

            case tiposDeSimbolos.FALSO:
                this.avancarEDevolverAnterior();
                return new Literal(this.hashArquivo, Number(simboloAtual.linha), false, 'lógico');

            case tiposDeSimbolos.FAZER:
                const simboloFazer = this.avancarEDevolverAnterior();
                return await this.fazerComoConstruto(simboloFazer);
            case tiposDeSimbolos.FUNCAO:
            case tiposDeSimbolos.FUNÇÃO:
                const simboloFuncao = this.avancarEDevolverAnterior();
                const corpoDaFuncao = await this.corpoDaFuncao(simboloFuncao.lexema);
                this.pilhaEscopos.definirInformacoesVariavel(
                    simboloFuncao.lexema,
                    new InformacaoElementoSintatico(simboloFuncao.lexema, 'função')
                );
                return corpoDaFuncao;

            case tiposDeSimbolos.IDENTIFICADOR:
                const simboloIdentificador: SimboloInterface = this.avancarEDevolverAnterior();
                let tipoOperando: string;

                if (this.intuirTipoQualquerParaIdentificadores) {
                    // Esta indicação é utilizada para compreensões de lista, onde o
                    // tipo do identificador de iteração é 'qualquer' por definição.
                    tipoOperando = 'qualquer';
                    this.pilhaEscopos.definirInformacoesVariavel(
                        simboloIdentificador.lexema,
                        new InformacaoElementoSintatico(simboloIdentificador.lexema, 'qualquer')
                    );
                } else if (this.ehTipoDefinidoEmCodigo(simboloIdentificador.lexema)) {
                    tipoOperando = simboloIdentificador.lexema;
                } else {
                    try {
                        tipoOperando = this.pilhaEscopos.obterTipoVariavelPorNome(
                            simboloIdentificador.lexema
                        );
                    } catch (erro: any) {
                        throw this.erro(simboloIdentificador, erro.message);
                    }
                }

                // Se o próximo símbolo é um incremento ou um decremento,
                // aqui deve retornar um unário correspondente.
                // Caso contrário, apenas retornar um construto de variável.
                if (this.proximoSimboloEIncrementoOuDecrementoPosfixado()) {
                    const simboloIncrementoDecremento: SimboloInterface =
                        this.avancarEDevolverAnterior();
                    return new Unario(
                        this.hashArquivo,
                        simboloIncrementoDecremento,
                        new Variavel(
                            this.hashArquivo,
                            simboloIdentificador,
                            tipoOperando || 'qualquer'
                        ),
                        'DEPOIS'
                    );
                }

                return new Variavel(
                    this.hashArquivo,
                    simboloIdentificador,
                    tipoOperando || 'qualquer'
                );

            case tiposDeSimbolos.IMPORTAR:
                this.avancarEDevolverAnterior();
                return await this.construtoImportar();

            case tiposDeSimbolos.ISTO:
                this.avancarEDevolverAnterior();
                return new Isto(this.hashArquivo, Number(simboloAtual.linha), simboloAtual);

            case tiposDeSimbolos.LEIA:
                return await this.expressaoLeia();

            case tiposDeSimbolos.NULO:
                this.avancarEDevolverAnterior();
                return new Literal(this.hashArquivo, Number(simboloAtual.linha), null, 'nulo');

            case tiposDeSimbolos.NUMERO:
            case tiposDeSimbolos.NÚMERO:
            case tiposDeSimbolos.TEXTO:
                const simboloNumeroTexto: SimboloInterface = this.avancarEDevolverAnterior();
                const delimitadorTexto =
                    simboloNumeroTexto.tipo === tiposDeSimbolos.TEXTO
                        ? simboloNumeroTexto.delimitadorTexto
                        : undefined;
                // Um único caractere entre aspas simples é um `caractere` (issue #1537).
                const ehCaractere =
                    delimitadorTexto === "'" &&
                    typeof simboloNumeroTexto.literal === 'string' &&
                    ehUmCaractere(simboloNumeroTexto.literal);
                const tipoInferido = ehCaractere
                    ? 'caractere'
                    : simboloNumeroTexto.ehNumeroReal
                      ? 'real'
                      : inferirTipoVariavel(simboloNumeroTexto.literal);
                return new Literal(
                    this.hashArquivo,
                    Number(simboloNumeroTexto.linha),
                    simboloNumeroTexto.literal,
                    tipoInferido as TipoInferencia,
                    delimitadorTexto
                );

            case tiposDeSimbolos.PARA:
                const simboloPara = this.avancarEDevolverAnterior();
                return await this.paraComoConstruto(simboloPara);
            case tiposDeSimbolos.PARENTESE_ESQUERDO:
                this.avancarEDevolverAnterior();

                if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.PARENTESE_DIREITO)) {
                    return new TuplaN(this.hashArquivo, Number(simboloAtual.linha), []);
                }
                const expressao = await this.tupla();
                if (expressao instanceof TuplaN) {
                    this.consumir(
                        tiposDeSimbolos.PARENTESE_DIREITO,
                        "Esperado ')' após itens da tupla."
                    );
                    return expressao;
                }
                this.consumir(tiposDeSimbolos.PARENTESE_DIREITO, "Esperado ')' após a expressão.");

                return new Agrupamento(this.hashArquivo, Number(simboloAtual.linha), expressao);

            case tiposDeSimbolos.SUPER:
                const simboloSuper = this.avancarEDevolverAnterior();
                if (!this.superclasseAtual) {
                    throw this.erro(
                        this.simbolos[this.atual],
                        "'Super' usado fora de declaração de classe com herança."
                    );
                }

                return new Super(this.hashArquivo, simboloSuper, this.superclasseAtual);

            case tiposDeSimbolos.VERDADEIRO:
                this.avancarEDevolverAnterior();
                return new Literal(this.hashArquivo, Number(simboloAtual.linha), true, 'lógico');

            case tiposDeSimbolos.TIPO:
                this.avancarEDevolverAnterior();
                this.consumir(tiposDeSimbolos.DE, "Esperado 'de' após 'tipo'.");
                let construto: ConstrutoInterface;
                if (
                    this.verificarSeSimboloAtualEIgualA(
                        tiposDeSimbolos.ESCREVA,
                        tiposDeSimbolos.LEIA,
                        tiposDeSimbolos.FUNCAO,
                        tiposDeSimbolos.FUNÇÃO,
                        tiposDeSimbolos.SE,
                        tiposDeSimbolos.ENQUANTO,
                        tiposDeSimbolos.PARA,
                        tiposDeSimbolos.RETORNA,
                        tipoDeDadosDelegua.INTEIRO,
                        tipoDeDadosDelegua.TEXTO,
                        tipoDeDadosDelegua.VETOR,
                        tipoDeDadosDelegua.LOGICO,
                        tipoDeDadosDelegua.LÓGICO,
                        tipoDeDadosDelegua.VAZIO
                    )
                ) {
                    construto = new ComponenteLinguagem(this.hashArquivo, this.simboloAnterior());
                } else {
                    construto = await this.expressao();
                }

                if (construto.constructor === AcessoMetodoOuPropriedade) {
                    const construtoTipado = construto as AcessoMetodoOuPropriedade;
                    const acessoMetodoConhecido =
                        this.resolverAcessoMetodoConhecido(construtoTipado);
                    if (acessoMetodoConhecido) {
                        construto = acessoMetodoConhecido;
                    } else {
                        switch (construtoTipado.tipo) {
                            case tipoDeDadosDelegua.DICIONARIO:
                            case tipoDeDadosDelegua.DICIONÁRIO:
                                if (!(construtoTipado.simbolo.lexema in primitivasDicionario)) {
                                    throw this.erro(
                                        construtoTipado.simbolo,
                                        `${construtoTipado.simbolo.lexema} não é uma primitiva de dicionário.`
                                    );
                                }

                                const primitivaDicionarioSelecionada =
                                    primitivasDicionario[construtoTipado.simbolo.lexema];
                                construto = new AcessoMetodo(
                                    construtoTipado.hashArquivo,
                                    construtoTipado.objeto,
                                    construtoTipado.simbolo.lexema,
                                    primitivaDicionarioSelecionada.tipoRetorno
                                );
                                break;
                            case tipoDeDadosDelegua.INTEIRO:
                            case tipoDeDadosDelegua.NUMERO:
                            case tipoDeDadosDelegua.NÚMERO:
                                if (!(construtoTipado.simbolo.lexema in primitivasNumero)) {
                                    throw this.erro(
                                        construtoTipado.simbolo,
                                        `${construtoTipado.simbolo.lexema} não é uma primitiva de número.`
                                    );
                                }

                                const primitivaNumeroSelecionada =
                                    primitivasNumero[construtoTipado.simbolo.lexema];
                                construto = new AcessoMetodo(
                                    construtoTipado.hashArquivo,
                                    construtoTipado.objeto,
                                    construtoTipado.simbolo.lexema,
                                    primitivaNumeroSelecionada.tipoRetorno
                                );
                                break;
                            case tipoDeDadosDelegua.TEXTO:
                                if (!(construtoTipado.simbolo.lexema in primitivasTexto)) {
                                    throw this.erro(
                                        construtoTipado.simbolo,
                                        `${construtoTipado.simbolo.lexema} não é uma primitiva de texto.`
                                    );
                                }

                                const primitivaTextoSelecionada =
                                    primitivasTexto[construtoTipado.simbolo.lexema];
                                construto = new AcessoMetodo(
                                    construtoTipado.hashArquivo,
                                    construtoTipado.objeto,
                                    construtoTipado.simbolo.lexema,
                                    primitivaTextoSelecionada.tipoRetorno
                                );
                                break;
                            case tipoDeDadosDelegua.VETOR:
                            case tipoDeDadosDelegua.VETOR_NUMERO:
                            case tipoDeDadosDelegua.VETOR_NÚMERO:
                            case tipoDeDadosDelegua.VETOR_TEXTO:
                                if (!(construtoTipado.simbolo.lexema in primitivasVetor)) {
                                    throw this.erro(
                                        construtoTipado.simbolo,
                                        `${construtoTipado.simbolo.lexema} não é uma primitiva de vetor.`
                                    );
                                }

                                const primitivaVetorSelecionada =
                                    primitivasVetor[construtoTipado.simbolo.lexema];
                                construto = new AcessoMetodo(
                                    construtoTipado.hashArquivo,
                                    construtoTipado.objeto,
                                    construtoTipado.simbolo.lexema,
                                    primitivaVetorSelecionada.tipoRetorno
                                );
                                break;
                            default:
                                if (
                                    construtoTipado.tipo &&
                                    construtoTipado.tipo in this.tiposDefinidosEmCodigo
                                ) {
                                    const tipoCorrespondente = this.tiposDefinidosEmCodigo[
                                        construtoTipado.tipo
                                    ] as Classe;

                                    const possivelMetodo = tipoCorrespondente.metodos.filter(
                                        (m) => m.simbolo.lexema === construtoTipado.simbolo.lexema
                                    );
                                    if (possivelMetodo.length > 0) {
                                        construto = new AcessoMetodo(
                                            construtoTipado.hashArquivo,
                                            construtoTipado.objeto,
                                            construtoTipado.simbolo.lexema,
                                            possivelMetodo[0].tipo
                                        );
                                        break;
                                    }

                                    const possivelPropriedade =
                                        tipoCorrespondente.propriedades.filter(
                                            (p) => p.nome.lexema === construtoTipado.simbolo.lexema
                                        );
                                    if (possivelPropriedade.length > 0) {
                                        construto = new AcessoPropriedade(
                                            construtoTipado.hashArquivo,
                                            construtoTipado.objeto,
                                            construtoTipado.simbolo.lexema,
                                            possivelPropriedade[0].tipo
                                        );
                                        break;
                                    }
                                }
                        }
                    }
                }

                return new TipoDe(this.hashArquivo, simboloAtual, construto);
        }

        if (this.emAjuda) {
            const simboloNaoTratado = this.simbolos[this.atual];
            this.erros.push(
                this.erro(
                    simboloNaoTratado,
                    `Avaliador sintático não consegue lidar com o tópico de ajuda '${simboloNaoTratado.lexema}'.`
                )
            );
            this.avancarEDevolverAnterior();
            return new Literal(this.hashArquivo, Number(simboloNaoTratado.linha), null, 'nulo');
        }

        throw this.erro(this.simbolos[this.atual], 'Esperado expressão.');
    }

    /**
     * Resolve o tipo de uma coleção que está sendo fatiada (ex.: `colecao[1:3]`).
     * @param colecao O construto da coleção.
     * @returns O tipo da coleção, se conhecido.
     */
    protected resolverTipoColecaoFatiada(colecao: ConstrutoInterface): string | undefined {
        if (colecao instanceof Variavel) {
            try {
                return this.pilhaEscopos.obterTipoVariavelPorNome(colecao.simbolo.lexema);
            } catch (erro: any) {
                return 'qualquer';
            }
        }

        if (colecao instanceof AcessoMetodoOuPropriedade) {
            if (colecao.objeto instanceof Isto) {
                return this.resolverTipoObjetoAcessoMembro(colecao);
            }

            // Por convenção, o tipo de `AcessoMetodoOuPropriedade` é o do objeto acessado.
            const tipoObjeto = this.resolverTipoObjetoAcessoMembro(colecao.objeto);
            if (tipoObjeto && this.tiposDefinidosEmCodigo[tipoObjeto] instanceof Classe) {
                return this.buscarTipoMembroClasseDefinidaEmCodigo(
                    tipoObjeto,
                    colecao.simbolo.lexema
                );
            }

            return 'qualquer';
        }

        if (colecao instanceof Literal && typeof colecao.valor === 'string') {
            return 'texto';
        }

        return colecao.tipo;
    }

    protected resolverTipoAcessoIndiceVariavel(expressaoAnterior: ConstrutoInterface): string {
        let identificadorAcessado: string = '';
        switch (expressaoAnterior.constructor) {
            case Variavel:
                identificadorAcessado = (expressaoAnterior as Variavel).simbolo.lexema;
                break;
            default:
                return 'qualquer';
        }

        // Primeiro verificar se é acesso a índice de vetor.
        let tipoIdentificadorCorrespondente: string;
        try {
            tipoIdentificadorCorrespondente = this.pilhaEscopos.obterTipoVariavelPorNome(
                (expressaoAnterior as Variavel).simbolo.lexema
            );
        } catch (erro: any) {
            // Referência a identificador ainda não declarado; assumimos 'qualquer' e deixamos
            // o analisador semântico emitir o diagnóstico quando apropriado.
            tipoIdentificadorCorrespondente = 'qualquer';
        }

        if (
            !tipoIdentificadorCorrespondente.endsWith('[]') &&
            !ehTipoDicionario(tipoIdentificadorCorrespondente) &&
            !['qualquer', 'texto', 'tupla', 'vetor'].includes(tipoIdentificadorCorrespondente)
        ) {
            throw this.erro(
                this.simbolos[this.atual],
                `Tipo ${tipoIdentificadorCorrespondente} não suporta acesso por índice.`
            );
        }

        let tipoAcesso: string = 'qualquer';
        if (tipoIdentificadorCorrespondente.endsWith('[]')) {
            tipoAcesso = tipoIdentificadorCorrespondente.replace('[]', '');
        } else {
            tipoAcesso = 'qualquer';
        }

        return tipoAcesso;
    }

    /**
     * Resolve um construto do tipo `Variavel`, `AcessoMetodoOuPropriedade` ou `AcessoIndiceVariavel`
     * para um `ElementoMontaoTipos` correspondente, caso exista.
     * @param construto O construto.
     * @returns O `ElementoMontaoTipos` correspondente ou `null` se não existir.
     */
    protected resolverElementoMontao(construto: ConstrutoInterface): ElementoMontaoTipos | null {
        switch (construto.constructor) {
            case Variavel:
                try {
                    const nomeVariavel = (construto as Variavel).simbolo.lexema;
                    const elementoMontao = this.pilhaEscopos.obterElementoMontaoTipos(nomeVariavel);
                    if (elementoMontao.endereco) {
                        const referenciaMontaoTipos = this.montaoTipos.obterReferencia(
                            construto.hashArquivo,
                            construto.linha,
                            elementoMontao.endereco
                        );

                        if (referenciaMontaoTipos instanceof ElementoMontaoTipos) {
                            return referenciaMontaoTipos;
                        }

                        return null;
                    }

                    return elementoMontao;
                } catch {
                    return null;
                }
            case AcessoMetodoOuPropriedade: {
                const acesso = construto as AcessoMetodoOuPropriedade;
                const elementoObjeto = this.resolverElementoMontao(acesso.objeto);
                if (!elementoObjeto) {
                    return null;
                }

                return elementoObjeto.subElementos[acesso.simbolo.lexema] || null;
            }
            case AcessoIndiceVariavel: {
                const acessoIndice = construto as AcessoIndiceVariavel;
                const elementoObjeto = this.resolverElementoMontao(acessoIndice.entidadeChamada);
                if (!elementoObjeto || !(acessoIndice.indice instanceof Literal)) {
                    return null;
                }

                return elementoObjeto.subElementos[String(acessoIndice.indice.valor)] || null;
            }
            default:
                return null;
        }
    }

    /**
     * Tipo de uma propriedade declarada em uma classe definida no código, procurando também
     * nas superclasses.
     * @param nomeClasse O tipo do objeto acessado.
     * @param nomePropriedade O nome do membro acessado.
     * @returns O tipo da propriedade (`qualquer` se ela não declara tipo), ou `undefined` se
     *          o tipo não é uma classe conhecida ou o membro não é uma propriedade declarada.
     */
    protected tipoPropriedadeDeClasse(nomeClasse: string, nomePropriedade: string): string | undefined {
        const visitadas = new Set<string>();
        let atual: string | undefined = nomeClasse;
        while (atual && !visitadas.has(atual)) {
            visitadas.add(atual);
            const classe = this.tiposDefinidosEmCodigo[atual];
            if (!(classe instanceof Classe)) {
                return undefined;
            }
            const propriedade = classe.propriedades?.find((p) => p.nome.lexema === nomePropriedade);
            if (propriedade) {
                return propriedade.tipo || 'qualquer';
            }
            atual = classe.superClasses?.[0]?.simbolo?.lexema;
        }
        return undefined;
    }

    protected async resolverCadeiaChamadas(
        expressaoAnterior: ConstrutoInterface,
        tipoAnterior: string = 'qualquer'
    ): Promise<ConstrutoInterface> {
        if (!this.simbolos[this.atual]) {
            return expressaoAnterior;
        }

        switch (this.simbolos[this.atual].tipo) {
            case tiposDeSimbolos.PARENTESE_ESQUERDO:
                this.avancarEDevolverAnterior();

                const chamada = await this.finalizarChamada(
                    expressaoAnterior,
                    tipoAnterior
                );

                return await this.resolverCadeiaChamadas(chamada);
            case tiposDeSimbolos.PONTO:
                this.avancarEDevolverAnterior();

                const simboloAtual = this.simbolos[this.atual];

                if (
                    !simboloAtual ||
                    !/^[A-Za-z_$À-ÿ][A-Za-z0-9_$À-ÿ]*$/.test(simboloAtual.lexema)
                ) {
                    throw this.erro(
                        simboloAtual,
                        "Esperado nome do método ou propriedade após o '.'"
                    );
                }

                const nome = this.avancarEDevolverAnterior();

                let tipoInferido = expressaoAnterior.tipo;
                // Propriedade declarada de uma classe: o tipo do acesso é o da propriedade, não
                // o do objeto. (Métodos continuam com o tipo do objeto: a inferência da chamada
                // usa o objeto para encontrar o tipo de retorno.)
                const tipoPropriedade = this.tipoPropriedadeDeClasse(expressaoAnterior.tipo, nome.lexema);
                if (tipoPropriedade !== undefined) {
                    tipoInferido = tipoPropriedade;
                }
                // Se não for um dicionário anônimo (ou seja, ser variável ou constante com nome)
                if (
                    ehTipoDicionario(expressaoAnterior.tipo) &&
                    expressaoAnterior.constructor !== Dicionario
                ) {
                    const elementoMontaoTipos = this.resolverElementoMontao(expressaoAnterior);
                    if (elementoMontaoTipos && nome.lexema in elementoMontaoTipos.subElementos) {
                        tipoInferido = elementoMontaoTipos.subElementos[nome.lexema].tipo;
                    }
                }

                const acesso = new AcessoMetodoOuPropriedade(
                    this.hashArquivo,
                    expressaoAnterior,
                    nome,
                    tipoInferido
                );
                return await this.resolverCadeiaChamadas(acesso, tipoInferido);
            case tiposDeSimbolos.COLCHETE_ESQUERDO:
                const tipoAcesso = this.resolverTipoAcessoIndiceVariavel(expressaoAnterior);

                this.avancarEDevolverAnterior();

                // Determina se é intervalo ([:]), índice único ([indice]) ou
                // intervalo com passo ([inicio:fim:passo]).
                let indiceInicio: ConstrutoInterface | null = null;
                let indiceFim: ConstrutoInterface | null = null;
                let indicePasso: ConstrutoInterface | null = null;

                // Se começar com ':', não há início explícito (ex.: `[:fim]`).
                if (this.simbolos[this.atual].tipo !== tiposDeSimbolos.DOIS_PONTOS) {
                    indiceInicio = await this.expressao();
                }

                if (this.simbolos[this.atual].tipo === tiposDeSimbolos.DOIS_PONTOS) {
                    // É um intervalo: [inicio:fim] ou [inicio:fim:passo].
                    this.avancarEDevolverAnterior(); // Pula ':'.

                    if (
                        this.simbolos[this.atual].tipo !== tiposDeSimbolos.COLCHETE_DIREITO &&
                        this.simbolos[this.atual].tipo !== tiposDeSimbolos.DOIS_PONTOS
                    ) {
                        indiceFim = await this.expressao();
                    }

                    if (this.simbolos[this.atual].tipo === tiposDeSimbolos.DOIS_PONTOS) {
                        this.avancarEDevolverAnterior(); // Pula segundo ':'.

                        if (this.simbolos[this.atual].tipo !== tiposDeSimbolos.COLCHETE_DIREITO) {
                            indicePasso = await this.expressao();
                        }
                    }

                    const simboloFechamento = this.consumir(
                        tiposDeSimbolos.COLCHETE_DIREITO,
                        "Esperado ']' após intervalo."
                    );

                    // Fatiamento retorna uma coleção do mesmo tipo de elemento.
                    // Fatiar um texto resulta em texto. Se o tipo da coleção é
                    // indeterminado, o tipo do fatiamento também é.
                    const tipoColecao = this.resolverTipoColecaoFatiada(expressaoAnterior);
                    let tipoIntervalo = tipoAcesso + '[]';
                    if (tipoColecao === 'texto') {
                        tipoIntervalo = 'texto';
                    } else if (!tipoColecao || tipoColecao === 'qualquer') {
                        tipoIntervalo = 'qualquer';
                    }

                    const acessoIntervalo = new AcessoIntervaloVariavel(
                        this.hashArquivo,
                        expressaoAnterior,
                        indiceInicio,
                        indiceFim,
                        indicePasso,
                        simboloFechamento,
                        tipoIntervalo
                    );

                    return await this.resolverCadeiaChamadas(acessoIntervalo);
                } else {
                    // É um índice único
                    const simboloFechamento = this.consumir(
                        tiposDeSimbolos.COLCHETE_DIREITO,
                        "Esperado ']' após escrita do indice."
                    );

                    const acessoVariavel = new AcessoIndiceVariavel(
                        this.hashArquivo,
                        expressaoAnterior,
                        indiceInicio!,
                        simboloFechamento,
                        tipoAcesso
                    );

                    return await this.resolverCadeiaChamadas(acessoVariavel);
                }
            default:
                // Se o próximo símbolo é um incremento ou um decremento, e a cadeia de
                // chamadas terminou aqui (ex.: `x[0]++`, `objeto.propriedade--`), aqui
                // deve retornar um unário pós-fixado correspondente.
                if (this.proximoSimboloEIncrementoOuDecrementoPosfixado()) {
                    const simboloIncrementoDecremento: SimboloInterface =
                        this.avancarEDevolverAnterior();
                    this.verificarElementoModificavel(expressaoAnterior, simboloIncrementoDecremento);
                    return new Unario(
                        this.hashArquivo,
                        simboloIncrementoDecremento,
                        expressaoAnterior,
                        'DEPOIS'
                    );
                }

                return expressaoAnterior;
        }
    }

    override async chamar(): Promise<ConstrutoInterface> {
        let expressao = await this.primario();
        return await this.resolverCadeiaChamadas(expressao);
    }

    /**
     * `AcessoMetodoOuPropriedade` é um construto intermediário em Delégua, e deve ser resolvido como outro
     * construto antes de qualquer outra próxima etapa. Algumas validações adicionais também ocorrem aqui.
     * @param {AcessoMetodoOuPropriedade} entidadeChamadaResolvida O construto original.
     * @returns {ConstrutoInterface} O construto resolvido como um tipo mais específico.
     * @see finalizarChamada
     */
    protected resolverEntidadeChamadaAcessoMetodoOuPropriedade(
        entidadeChamadaResolvida: AcessoMetodoOuPropriedade
    ): ConstrutoInterface {
        const construtoTipado: AcessoMetodoOuPropriedade = entidadeChamadaResolvida;
        const acessoMetodoConhecido = this.resolverAcessoMetodoConhecido(construtoTipado);
        if (acessoMetodoConhecido) {
            return acessoMetodoConhecido;
        }

        switch (entidadeChamadaResolvida.tipo) {
            case tipoDeDadosDelegua.DICIONARIO:
            case tipoDeDadosDelegua.DICIONÁRIO:
                if (construtoTipado.simbolo.lexema in primitivasDicionario) {
                    const primitivaDicionarioSelecionada =
                        primitivasDicionario[construtoTipado.simbolo.lexema];
                    return new AcessoMetodo(
                        construtoTipado.hashArquivo,
                        construtoTipado.objeto,
                        construtoTipado.simbolo.lexema,
                        primitivaDicionarioSelecionada.tipoRetorno
                    );
                }
                // Dicionários podem guardar funções em chaves (`d.f()`): o membro
                // só pode ser verificado em tempo de execução.
                break;

            case tipoDeDadosDelegua.INTEIRO:
            case tipoDeDadosDelegua.NUMERO:
            case tipoDeDadosDelegua.NÚMERO:
                if (construtoTipado.simbolo.lexema in primitivasNumero) {
                    const primitivaNumeroSelecionada =
                        primitivasNumero[construtoTipado.simbolo.lexema];
                    return new AcessoMetodo(
                        construtoTipado.hashArquivo,
                        construtoTipado.objeto,
                        construtoTipado.simbolo.lexema,
                        primitivaNumeroSelecionada.tipoRetorno
                    );
                }
                throw this.erroPrimitivaInexistente(construtoTipado);

            case tipoDeDadosDelegua.MODULO:
            case tipoDeDadosDelegua.MÓDULO:
                // Há dois casos para resolução de módulo:
                // Um quando o módulo é definido no próprio código (por exemplo, em um outro arquivo `.delegua`).
                // Outro quando é importado de uma biblioteca externa.

                // Este é o caso quando o módulo vem de outro arquivo `.delegua`.
                if (construtoTipado.simbolo.lexema in this.tiposDefinidosEmCodigo) {
                    // Construtor de classe.
                    return new Variavel(
                        construtoTipado.hashArquivo,
                        construtoTipado.simbolo,
                        construtoTipado.objeto.tipo
                    );
                }

                return new AcessoMetodo(
                    construtoTipado.hashArquivo,
                    construtoTipado.objeto,
                    construtoTipado.simbolo.lexema
                );

            case tipoDeDadosDelegua.TEXTO:
                if (construtoTipado.simbolo.lexema in primitivasTexto) {
                    const primitivaTextoSelecionada =
                        primitivasTexto[construtoTipado.simbolo.lexema];
                    return new AcessoMetodo(
                        construtoTipado.hashArquivo,
                        construtoTipado.objeto,
                        construtoTipado.simbolo.lexema,
                        primitivaTextoSelecionada.tipoRetorno
                    );
                }
                throw this.erroPrimitivaInexistente(construtoTipado);

            case tipoDeDadosDelegua.VETOR:
            case tipoDeDadosDelegua.VETOR_NUMERO:
            case tipoDeDadosDelegua.VETOR_NÚMERO:
            case tipoDeDadosDelegua.VETOR_TEXTO:
                if (construtoTipado.simbolo.lexema in primitivasVetor) {
                    const primitivaVetorSelecionada =
                        primitivasVetor[construtoTipado.simbolo.lexema];
                    return new AcessoMetodo(
                        construtoTipado.hashArquivo,
                        construtoTipado.objeto,
                        construtoTipado.simbolo.lexema,
                        primitivaVetorSelecionada.tipoRetorno
                    );
                }
                throw this.erroPrimitivaInexistente(construtoTipado);
        }

        return entidadeChamadaResolvida;
    }

    /**
     * Chamada de método inexistente em valor de tipo primitivo conhecido (texto,
     * número, vetor ou dicionário). É o mesmo erro da inferência de tipos de
     * variáveis, também em declarações de expressão e argumentos (issue #1503).
     * @param {AcessoMetodoOuPropriedade} construtoTipado O acesso ao método.
     * @returns {ErroAvaliadorSintatico} O erro.
     */
    protected erroPrimitivaInexistente(construtoTipado: AcessoMetodoOuPropriedade): ErroAvaliadorSintatico {
        return this.erro(
            construtoTipado.simbolo,
            `Primitiva '${construtoTipado.simbolo.lexema}' não existe.`
        );
    }

    private obterTiposParaConsultaPrimitiva(tipo: string): string[] {
        const tipoBase = removerAnulabilidade(tipo);
        switch (tipoBase) {
            case tipoDeDadosDelegua.DICIONARIO:
            case tipoDeDadosDelegua.DICIONÁRIO:
                return ['dicionário'];
            case tipoDeDadosDelegua.INTEIRO:
            case tipoDeDadosDelegua.NUMERO:
            case tipoDeDadosDelegua.NÚMERO:
            case tipoDeDadosDelegua.REAL:
                return ['número'];
            case tipoDeDadosDelegua.TEXTO:
            // Métodos de um caractere são os de texto (issue #1537).
            case tipoDeDadosDelegua.CARACTERE:
                return ['texto'];
            case tipoDeDadosDelegua.VETOR:
            case tipoDeDadosDelegua.VETOR_INTEIRO:
            case tipoDeDadosDelegua.VETOR_LOGICO:
            case tipoDeDadosDelegua.VETOR_LÓGICO:
            case tipoDeDadosDelegua.VETOR_NUMERO:
            case tipoDeDadosDelegua.VETOR_NÚMERO:
            case tipoDeDadosDelegua.VETOR_QUALQUER:
            case tipoDeDadosDelegua.VETOR_TEXTO:
                return ['vetor'];
            default:
                return [tipoBase];
        }
    }

    private resolverAcessoMetodoConhecido(
        construtoTipado: AcessoMetodoOuPropriedade
    ): AcessoMetodo | null {
        // Métodos de `extensão de objeto` valem para valores de qualquer tipo.
        const tiposParaConsulta = [
            ...this.obterTiposParaConsultaPrimitiva(construtoTipado.tipo as string),
            'objeto',
        ];

        for (const tipoConsulta of tiposParaConsulta) {
            const primitivasPorTipo = this.primitivasConhecidas[tipoConsulta];
            if (!primitivasPorTipo) {
                continue;
            }

            const informacoesPrimitiva = primitivasPorTipo[construtoTipado.simbolo.lexema];
            if (informacoesPrimitiva) {
                return new AcessoMetodo(
                    construtoTipado.hashArquivo,
                    construtoTipado.objeto,
                    construtoTipado.simbolo.lexema,
                    informacoesPrimitiva.tipo
                );
            }
        }

        return null;
    }

    protected validarArgumentosEntidadeChamada(
        argumentosEntidadeChamada: InformacaoElementoSintatico[],
        argumentosUtilizados: ConstrutoInterface[]
    ): string[] {
        if (argumentosEntidadeChamada.length === 0) {
            return [];
        }

        const possiveisErros = [];
        for (const [indice, argumentoEntidadeChamada] of argumentosEntidadeChamada.entries()) {
            const argumentoUtilizado = argumentosUtilizados[indice];

            if (!argumentoUtilizado) {
                if (argumentoEntidadeChamada.obrigatorio) {
                    possiveisErros.push(
                        `Argumento ${argumentoEntidadeChamada.nome} é obrigatório, mas não foi fornecido.`
                    );
                }
                continue;
            }

            if (argumentoUtilizado.tipo === null || argumentoUtilizado.tipo === undefined) {
                continue;
            }

            const argumentoEntidadeChamadaQualquer =
                argumentoEntidadeChamada.tipo.startsWith('qualquer');
            const argumentoUtilizadoQualquer = argumentoUtilizado.tipo.startsWith('qualquer');

            // Este caso é tarefa do analisador semântico apontar.
            if (argumentoEntidadeChamadaQualquer || argumentoUtilizadoQualquer) {
                continue;
            }

            const argumentoEntidadeChamadaVetor = argumentoEntidadeChamada.tipo.endsWith('[]');
            const argumentoUtilizadoVetor = argumentoUtilizado.tipo.endsWith('[]');

            if (argumentoEntidadeChamadaVetor !== argumentoUtilizadoVetor) {
                possiveisErros.push(
                    `Argumento: ${argumentoEntidadeChamada.nome}. Tipo esperado: ${argumentoEntidadeChamada.tipo}; Tipo utilizado: ${argumentoUtilizado.tipo}`
                );
                continue;
            }

            const tipoArgumentoUtilizado =
                argumentoUtilizado.tipo.startsWith('funcao') ||
                argumentoUtilizado.tipo.startsWith('função') ||
                argumentoUtilizado instanceof FuncaoConstruto
                    ? 'função'
                    : this.normalizarTipoNumerico(argumentoUtilizado.tipo);
            const tipoArgumentoEntidadeChamada =
                argumentoEntidadeChamada.tipo.startsWith('funcao') ||
                argumentoEntidadeChamada.tipo.startsWith('função')
                    ? 'função'
                    : this.normalizarTipoNumerico(argumentoEntidadeChamada.tipo);

            if (tipoArgumentoUtilizado !== tipoArgumentoEntidadeChamada) {
                possiveisErros.push(
                    `Argumento: ${argumentoEntidadeChamada.nome}. Tipo esperado: ${argumentoEntidadeChamada.tipo}; Tipo utilizado: ${argumentoUtilizado.tipo}`
                );
            }
        }

        return possiveisErros;
    }

    /**
     * `número`, `real`, `inteiro` e `longo` são todos representados internamente
     * como números primitivos, então são intercambiáveis na validação de tipos de
     * argumentos de chamadas de função/método.
     * @param tipo O tipo a ser normalizado.
     * @returns `número` quando `tipo` é um dos tipos numéricos primitivos, ou `tipo` sem alterações.
     */
    private normalizarTipoNumerico(tipo: string): string {
        return ['número', 'numero', 'real', 'inteiro', 'longo'].includes(tipo) ? 'número' : tipo;
    }

    /**
     * Garante que um construto usado em um contexto explicitamente tipado como `real`
     * (declaração de variável/constante, valor padrão de parâmetro, retorno de função ou
     * argumento de `real()`) seja tratado como ponto flutuante na tradução, mesmo que o
     * valor original seja um `número` inteiro-valorado:
     * - Se for um literal numérico (ex.: `10`), apenas marca seu tipo como `real` para que
     *   os tradutores emitam `10.0` em vez de `10`.
     * - Se for outra expressão de tipo numérico conhecido (variável, chamada, etc., ex.: `y`
     *   onde `y: número`), envolve o construto em uma chamada a `real(...)`, que os
     *   tradutores mapeiam para a conversão de ponto flutuante idiomática de cada linguagem
     *   (ex.: `float(y)` em Python, `y.to_f` em Ruby).
     * - Se o tipo do construto já é `real`, ou é desconhecido (`qualquer`) ou não numérico,
     *   retorna o construto sem alterações — não é seguro converter estaticamente.
     * @param construto O construto a ser garantido como `real`.
     * @returns O construto (possivelmente envolvido em `real(...)`) a ser usado no lugar do original.
     */
    private garantirTipoReal<T extends ConstrutoInterface | undefined>(construto: T): T | Chamada {
        if (!construto) {
            return construto;
        }

        if (construto.constructor === Literal && typeof (construto as Literal).valor === 'number') {
            (construto as Literal).tipo = 'real';
            return construto;
        }

        if (construto.tipo === 'real') {
            return construto;
        }

        const ehTipoNumericoConhecido =
            typeof construto.tipo === 'string' &&
            ['número', 'numero', 'inteiro', 'longo'].includes(construto.tipo);

        if (!ehTipoNumericoConhecido) {
            return construto;
        }

        const simboloReal = new Simbolo(
            tiposDeSimbolos.IDENTIFICADOR,
            'real',
            null,
            construto.linha,
            construto.hashArquivo
        );

        const chamadaReal = new Chamada(
            construto.hashArquivo,
            new Variavel(construto.hashArquivo, simboloReal, 'função'),
            [construto]
        );
        chamadaReal.tipo = 'real';

        return chamadaReal;
    }

    /**
     * Diversas verificações de resolução de entidade chamada, como resolver chamada da pilha ou usar referência, argumentos, etc.
     * @param entidadeChamada O construto da entidade chamada.
     * @param argumentos Os argumentos utilizados na chamada.
     * @param tipoPrimitiva Se for uma primitiva, o tipo dela. Senão, `undefined`.
     * @returns A entidade chamada resolvida, se as validações passarem.
     */
    protected resolverEntidadeChamada(
        entidadeChamada: ConstrutoInterface,
        argumentos: ConstrutoInterface[],
        tipoPrimitiva: string | undefined = undefined
    ): ConstrutoInterface {
        if (entidadeChamada.constructor === AcessoMetodoOuPropriedade) {
            return this.resolverEntidadeChamadaAcessoMetodoOuPropriedade(
                entidadeChamada as AcessoMetodoOuPropriedade
            );
        }

        if (entidadeChamada.constructor === Variavel) {
            const entidadeChamadaResolvidaVariavel = entidadeChamada as Variavel;

            // `real(valor)` converte explicitamente para ponto flutuante, então um
            // literal numérico passado diretamente deve preservar a natureza real
            // na tradução (ex.: `real(10)` -> `real(10.0)`). Note que aqui só marcamos
            // literais diretamente, sem usar garantirTipoReal(): o argumento já está
            // dentro de uma chamada a `real(...)`, então não deve ser envolvido de novo.
            if (entidadeChamadaResolvidaVariavel.simbolo.lexema === 'real' && argumentos.length > 0) {
                const primeiroArgumento = argumentos[0];
                if (
                    primeiroArgumento.constructor === Literal &&
                    typeof (primeiroArgumento as Literal).valor === 'number'
                ) {
                    (primeiroArgumento as Literal).tipo = 'real';
                }
            }

            const informacoesFuncaoBibliotecaGlobal = this.pilhaEscopos.obterBibliotecaGlobal(
                entidadeChamadaResolvidaVariavel.simbolo.lexema
            ) as InformacaoElementoSintatico;

            if (
                informacoesFuncaoBibliotecaGlobal &&
                Array.isArray(informacoesFuncaoBibliotecaGlobal.subElementos) &&
                informacoesFuncaoBibliotecaGlobal.subElementos.length > 0
            ) {
                const erros = this.validarArgumentosEntidadeChamada(
                    informacoesFuncaoBibliotecaGlobal.subElementos as InformacaoElementoSintatico[],
                    argumentos
                );

                if (erros.length > 0) {
                    throw new ErroAvaliadorSintatico(
                        entidadeChamadaResolvidaVariavel.simbolo,
                        `Erros ao resolver argumentos de chamada a ${entidadeChamadaResolvidaVariavel.simbolo.lexema}: \n${erros.reduce((mensagem, erro) => (mensagem += `${erro}\n`), '')}`
                    );
                }

                return entidadeChamadaResolvidaVariavel;
            }

            if (tipoPrimitiva === 'qualquer') {
                // Provavelmente uma chamada a alguma função da biblioteca global.
                // Até então, é sempre do tipo `InformacaoElementoSintatico`.
                const informacoesPossivelFuncaoBibliotecaGlobal: InformacaoElementoSintatico =
                    this.pilhaEscopos.obterBibliotecaGlobal(
                        entidadeChamadaResolvidaVariavel.simbolo.lexema
                    ) as InformacaoElementoSintatico;

                if (informacoesPossivelFuncaoBibliotecaGlobal) {
                    const erros = this.validarArgumentosEntidadeChamada(
                        informacoesPossivelFuncaoBibliotecaGlobal.subElementos as InformacaoElementoSintatico[],
                        argumentos
                    );
                    if (erros.length > 0) {
                        throw new ErroAvaliadorSintatico(
                            entidadeChamadaResolvidaVariavel.simbolo,
                            `Erros ao resolver argumentos de chamada a ${entidadeChamadaResolvidaVariavel.simbolo.lexema}: \n${erros.reduce((mensagem, erro) => (mensagem += `${erro}\n`), '')}`
                        );
                    }

                    return entidadeChamadaResolvidaVariavel;
                }
            }

            if (
                tipoPrimitiva !== 'qualquer' &&
                this.primitivasConhecidas[tipoPrimitiva as string].hasOwnProperty(
                    entidadeChamadaResolvidaVariavel.simbolo.lexema
                )
            ) {
                var informacoesPrimitiva =
                    this.primitivasConhecidas[tipoPrimitiva as string][
                        entidadeChamadaResolvidaVariavel.simbolo.lexema
                    ];
                const erros = this.validarArgumentosEntidadeChamada(
                    informacoesPrimitiva.subElementos as InformacaoElementoSintatico[],
                    argumentos
                );
                if (erros.length > 0) {
                    throw new ErroAvaliadorSintatico(
                        entidadeChamadaResolvidaVariavel.simbolo,
                        `Erros ao resolver argumentos de chamada a ${entidadeChamadaResolvidaVariavel.simbolo.lexema}: \n${erros.reduce((mensagem, erro) => (mensagem += `${erro}\n`), '')}`
                    );
                }

                return entidadeChamadaResolvidaVariavel;
            }

            if (entidadeChamadaResolvidaVariavel.simbolo.lexema in this.tiposDefinidosEmCodigo) {
                return entidadeChamadaResolvidaVariavel;
            }

            const possivelReferencia = this.pilhaEscopos.obterReferenciaFuncao(
                entidadeChamadaResolvidaVariavel.simbolo.lexema
            );

            if (possivelReferencia !== null) {
                return new ReferenciaFuncao(
                    entidadeChamadaResolvidaVariavel.hashArquivo,
                    entidadeChamadaResolvidaVariavel.linha,
                    entidadeChamadaResolvidaVariavel.simbolo,
                    entidadeChamadaResolvidaVariavel.tipo,
                    possivelReferencia.id
                );
            }

            return new ArgumentoReferenciaFuncao(
                entidadeChamadaResolvidaVariavel.hashArquivo,
                entidadeChamadaResolvidaVariavel.linha,
                entidadeChamadaResolvidaVariavel.simbolo
            );
        }

        return entidadeChamada;
    }

    override async finalizarChamada(
        entidadeChamada: ConstrutoInterface,
        tipoPrimitiva: string | undefined = undefined
    ): Promise<Chamada> {
        const argumentos: Array<ConstrutoInterface> = [];

        if (!this.verificarTipoSimboloAtual(tiposDeSimbolos.PARENTESE_DIREITO)) {
            do {
                // `apply()` em JavaScript aceita até 255 parâmetros.
                if (argumentos.length >= 255) {
                    throw this.erro(
                        this.simbolos[this.atual],
                        'Não pode haver mais de 255 argumentos.'
                    );
                }
                argumentos.push(await this.expressao());
            } while (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.VIRGULA));
        }

        this.consumir(tiposDeSimbolos.PARENTESE_DIREITO, "Esperado ')' após os argumentos.");

        // Toda chamada precisa saber de antemão qual o tipo resolvido.
        const entidadeChamadaResolvida = this.resolverEntidadeChamada(
            entidadeChamada,
            argumentos,
            tipoPrimitiva
        );

        const construtoChamada = new Chamada(
            this.hashArquivo,
            entidadeChamadaResolvida,
            argumentos
        );

        // A validação de tipos dos argumentos da entidade chamada existe em
        // avaliadores sintáticos derivados deste, como em `delegua-node`.
        // Pode ser que esta lógica seja trazida para cá no futuro.
        construtoChamada.tipo = 'qualquer';
        return construtoChamada;
    }

    override async unario(): Promise<ConstrutoInterface> {
        if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.INTERROGACAO)) {
            const operador = this.simbolos[this.atual - 1];
            const direito = await this.unario();
            this.erros.push(this.erro(operador, "O operador '?' deve ser precedido de uma condição para uso como operador ternário (ex: condição ? então : senão)."));
            return direito;
        }

        if (
            this.verificarSeSimboloAtualEIgualA(
                tiposDeSimbolos.NAO,
                tiposDeSimbolos.NEGACAO,
                tiposDeSimbolos.ADICAO,
                tiposDeSimbolos.SUBTRACAO,
                tiposDeSimbolos.BIT_NOT,
                tiposDeSimbolos.INCREMENTAR,
                tiposDeSimbolos.DECREMENTAR
            )
        ) {
            const operador = this.simbolos[this.atual - 1];
            const direito = await this.exponenciacao();
            if (
                operador.tipo === tiposDeSimbolos.NEGACAO ||
                operador.tipo === tiposDeSimbolos.NAO
            ) {
                this.verificarOperandoNegacao(operador, direito);
            }

            if (
                operador.tipo === tiposDeSimbolos.INCREMENTAR ||
                operador.tipo === tiposDeSimbolos.DECREMENTAR
            ) {
                this.verificarElementoModificavel(direito, operador);
            }
            return new Unario(this.hashArquivo, operador, direito, 'ANTES');
        }

        return await this.chamar();
    }

    private verificarOperandosComparacao(
        operador: SimboloInterface,
        esquerda: ConstrutoInterface,
        direita: ConstrutoInterface
    ): void {
        if (esquerda instanceof Literal && direita instanceof Literal) {
            const tipoEsquerda = (esquerda as Literal).tipo;
            const tipoDireita = (direita as Literal).tipo;
            // Caracteres e textos podem ser comparados entre si (issue #1537).
            const textual = (tipo: string) => (tipo === 'caractere' ? 'texto' : tipo);
            if (
                tipoEsquerda !== 'qualquer' &&
                tipoEsquerda !== 'nulo' &&
                tipoDireita !== 'qualquer' &&
                tipoDireita !== 'nulo' &&
                textual(tipoEsquerda) !== textual(tipoDireita)
            ) {
                this.erros.push(
                    this.erro(
                        operador,
                        `Operadores de comparação não podem ser usados com tipos diferentes. Tipos recebidos: '${tipoEsquerda}' e '${tipoDireita}'.`
                    )
                );
            }
        }
    }

    private verificarOperandoNegacao(operador: any, operando: ConstrutoInterface): void {
        if (operando instanceof Literal) {
            if (operando.tipo !== 'lógico') {
                this.erros.push(
                    this.erro(
                        operador,
                        `Operador '!' só pode ser usado com valores lógicos. Tipo recebido: ${operando.tipo}.`
                    )
                );
            }
            return;
        }
        if (operando instanceof Unario) {
            const tipoOp = operando.operador.tipo as string;
            if (tipoOp === tiposDeSimbolos.NEGACAO || tipoOp === tiposDeSimbolos.NAO) {
                return;
            }
            this.verificarOperandoNegacao(operador, operando.operando);
        }
    }

    /**
     * A exponenciacão é uma exceção na ordem de avaliação (resolve primeiro à direita).
     * Por isso `direito` chama `exponenciacao()`, e não `unario()`.
     * @returns {Binario} A expressão binária na forma do construto `Binario`.
     */
    override async exponenciacao(): Promise<ConstrutoInterface> {
        let expressao = await this.unario();

        while (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.EXPONENCIACAO)) {
            const operador = this.simbolos[this.atual - 1];
            const direito = await this.exponenciacao();
            expressao = new Binario(this.hashArquivo, expressao, operador, direito);
        }

        return expressao;
    }

    /**
     * Verifica recursivamente se um construto é ou contém uma operação unária em um vetor.
     * Isso bloqueia padrões de ofuscação como !![] usado em operações aritméticas.
     */
    private verificarOperacaoUnariaEmVetor(construto: ConstrutoInterface): boolean {
        if (construto instanceof Unario) {
            const operando = construto.operando;
            // Verifica se o operando é um vetor
            if (
                operando instanceof Vetor ||
                operando.tipo === 'vetor' ||
                (operando.tipo as string).endsWith('[]')
            ) {
                return true;
            }
            // Verifica recursivamente para casos como !![]
            if (operando instanceof Unario) {
                return this.verificarOperacaoUnariaEmVetor(operando);
            }
        }
        return false;
    }

    protected verificacaoOperacoesBinariasIlegais(
        esquerdo: ConstrutoInterface,
        direito: ConstrutoInterface,
        operador: SimboloInterface
    ) {
        // Bloquear operações aritméticas com operações unárias em vetores (padrão de ofuscação tipo !![] * 1)
        if (this.verificarOperacaoUnariaEmVetor(esquerdo)) {
            throw this.erro(
                operador,
                `Operação inválida: não é possível realizar operação ${operador.lexema} com expressão unária aplicada a vetor.`
            );
        }

        if (this.verificarOperacaoUnariaEmVetor(direito)) {
            throw this.erro(
                operador,
                `Operação inválida: não é possível realizar operação ${operador.lexema} com expressão unária aplicada a vetor.`
            );
        }

        if (esquerdo.tipo === 'vetor' || !!esquerdo.tipo?.endsWith('[]')) {
            if (['dicionario', 'dicionário', 'nulo'].includes(direito.tipo as string)) {
                throw this.erro(
                    operador,
                    `Operação inválida: não é possível realizar operação ${operador.lexema} entre vetor e ${direito.tipo}.`
                );
            }
        }

        if (direito.tipo === 'vetor' || !!direito.tipo?.endsWith('[]')) {
            if (['dicionario', 'dicionário', 'nulo'].includes(esquerdo.tipo as string)) {
                throw this.erro(
                    operador,
                    `Operação inválida: não é possível realizar operação ${operador.lexema} entre vetor e ${esquerdo.tipo}.`
                );
            }
        }

        if (esquerdo.tipo === 'dicionario' || esquerdo.tipo === 'dicionário') {
            if (['vetor', 'nulo'].includes(direito.tipo as string)) {
                throw this.erro(
                    operador,
                    `Operação inválida: não é possível realizar operação ${operador.lexema} entre dicionário e ${direito.tipo}.`
                );
            }
        }

        if (direito.tipo === 'dicionario' || direito.tipo === 'dicionário') {
            if (['vetor', 'nulo'].includes(esquerdo.tipo as string)) {
                throw this.erro(
                    operador,
                    `Operação inválida: não é possível realizar operação ${operador.lexema} entre dicionário e ${esquerdo.tipo}.`
                );
            }
        }
    }

    override async multiplicar(): Promise<ConstrutoInterface> {
        let expressao = await this.exponenciacao();

        while (
            this.verificarSeSimboloAtualEIgualA(
                tiposDeSimbolos.DIVISAO,
                tiposDeSimbolos.DIVISAO_INTEIRA,
                tiposDeSimbolos.MODULO,
                tiposDeSimbolos.MULTIPLICACAO
            )
        ) {
            const operador = this.simbolos[this.atual - 1];
            const direito = await this.exponenciacao();
            this.verificacaoOperacoesBinariasIlegais(expressao, direito, operador);
            expressao = new Binario<TipoDeSimboloDelegua>(
                this.hashArquivo,
                expressao,
                operador,
                direito
            );
        }

        return expressao;
    }

    /**
     * Se símbolo de operação é `+` ou `-`, monta objeto `Binario` para
     * ser avaliado pelo Interpretador.
     * @returns Um Construto, normalmente um `Binario`, ou `Unario` se houver alguma operação unária para ser avaliada.
     */
    override async adicaoOuSubtracao(): Promise<ConstrutoInterface> {
        let expressao = await this.multiplicar();

        while (
            this.verificarSeSimboloAtualEIgualA(
                tiposDeSimbolos.SUBTRACAO,
                tiposDeSimbolos.ADICAO
            )
        ) {
            const operador = this.simbolos[this.atual - 1];

            const direito = await this.multiplicar();
            this.verificacaoOperacoesBinariasIlegais(expressao, direito, operador);

            expressao = new Binario<TipoDeSimboloDelegua>(
                this.hashArquivo,
                expressao,
                operador,
                direito
            );
        }

        return expressao;
    }

    override async bitShift(): Promise<ConstrutoInterface> {
        let expressao = await this.adicaoOuSubtracao();

        while (
            this.verificarSeSimboloAtualEIgualA(
                tiposDeSimbolos.MENOR_MENOR,
                tiposDeSimbolos.MAIOR_MAIOR
            )
        ) {
            const operador = this.simbolos[this.atual - 1];
            const direito = await this.adicaoOuSubtracao();
            expressao = new Binario<TipoDeSimboloDelegua>(
                this.hashArquivo,
                expressao,
                operador,
                direito
            );
        }

        return expressao;
    }

    override async bitE(): Promise<ConstrutoInterface> {
        let expressao = await this.bitShift();

        while (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.BIT_AND)) {
            const operador = this.simbolos[this.atual - 1];
            const direito = await this.bitShift();
            expressao = new Binario<TipoDeSimboloDelegua>(
                this.hashArquivo,
                expressao,
                operador,
                direito
            );
        }

        return expressao;
    }

    override async bitOu(): Promise<ConstrutoInterface> {
        let expressao = await this.bitE();

        while (
            this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.BIT_OR, tiposDeSimbolos.CIRCUMFLEXO)
        ) {
            const operador = this.simbolos[this.atual - 1];
            const direito = await this.bitE();
            expressao = new Binario<TipoDeSimboloDelegua>(
                this.hashArquivo,
                expressao,
                operador,
                direito
            );
        }

        return expressao;
    }

    protected override validacaoComparacao(
        operador: any,
        esquerda: ConstrutoInterface,
        direita: ConstrutoInterface
    ): void {
        this.verificarOperandosComparacao(operador, esquerda, direita);
    }

    protected override criarConstrutoComparacao(
        esquerda: ConstrutoInterface,
        operador: any,
        direita: ConstrutoInterface
    ): ConstrutoInterface {
        return new Binario<TipoDeSimboloDelegua>(
            this.hashArquivo,
            esquerda,
            operador,
            direita
        );
    }

    override async comparar(): Promise<ConstrutoInterface> {
        return await this.logicaComumComparacao(() => this.bitOu());
    }

    override async comparacaoIgualdade(): Promise<ConstrutoInterface> {
        let expressao = await this.comparar();

        while (
            this.verificarSeSimboloAtualEIgualA(
                tiposDeSimbolos.DIFERENTE,
                tiposDeSimbolos.IGUAL_IGUAL
            )
        ) {
            const operador = this.simbolos[this.atual - 1];
            const esquerda = expressao;
            const direito = await this.comparar();
            this.verificarOperandosComparacao(operador, esquerda, direito);
            expressao = new Binario<TipoDeSimboloDelegua>(
                this.hashArquivo,
                esquerda,
                operador,
                direito
            );
        }

        return expressao;
    }

    override async em(): Promise<ConstrutoInterface> {
        let expressao = await this.comparacaoIgualdade();

        while (
            this.verificarSeSimboloAtualEIgualA(
                tiposDeSimbolos.EM,
                tiposDeSimbolos.CONTEM,
                tiposDeSimbolos.NAO
            )
        ) {
            let operador = this.simbolos[this.atual - 1];
            let negado = false;
            if (operador.tipo === tiposDeSimbolos.NAO) {
                operador = this.consumir(
                    tiposDeSimbolos.CONTEM,
                    `Esperado palavra reservada 'contém' ou 'contem' após palavra reservada ${operador.lexema}.`
                );
                negado = true;
            }

            const direito = await this.comparacaoIgualdade();
            expressao = new Logico(this.hashArquivo, expressao, operador, direito);
            (expressao as Logico).negado = negado;
        }

        return expressao;
    }

    override async e(): Promise<ConstrutoInterface> {
        let expressao = await this.em();

        while (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.E)) {
            const operador = this.simbolos[this.atual - 1];
            const direito = await this.em();
            expressao = new Logico(this.hashArquivo, expressao, operador, direito);
        }

        return expressao;
    }

    protected async elvis(): Promise<ConstrutoInterface> {
        let expressao = await this.ou();

        if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.ELVIS)) {
            const direito = await this.ou();
            const tipoEsquerda = this.inferirTipoExpressaoParaAnulabilidade(expressao);
            const tipoDireita = this.inferirTipoExpressaoParaAnulabilidade(direito);
            let tipoResultado = 'qualquer';

            if (
                tipoDireita &&
                tipoDireita !== tipoDeDadosDelegua.NULO &&
                !ehTipoAnulavel(tipoDireita)
            ) {
                if (tipoEsquerda && ehTipoAnulavel(tipoEsquerda)) {
                    tipoResultado = removerAnulabilidade(tipoEsquerda);
                } else if (
                    !tipoEsquerda ||
                    tipoEsquerda === tipoDeDadosDelegua.NULO ||
                    tipoEsquerda === 'qualquer'
                ) {
                    tipoResultado = tipoDireita;
                } else {
                    tipoResultado = tipoEsquerda;
                }
            } else if (tipoEsquerda) {
                tipoResultado = tipoEsquerda;
            }

            return new Elvis(this.hashArquivo, expressao, direito, tipoResultado);
        }

        return expressao;
    }

    /**
     * Resolve o tipo de uma expressão para verificação de nulabilidade em
     * declarações, atribuições e operador Elvis (issue #1554).
     * @param {ConstrutoInterface} valor A expressão avaliada.
     * @returns {string | undefined} O tipo conhecido, ou `undefined`.
     */
    protected inferirTipoExpressaoParaAnulabilidade(
        valor: ConstrutoInterface
    ): string | undefined {
        if (valor instanceof Literal && valor.tipo === tipoDeDadosDelegua.NULO) {
            return tipoDeDadosDelegua.NULO;
        }
        if (valor instanceof Chamada) {
            return this.logicaComumInferenciaTiposVariaveisEConstantes(valor, 'qualquer');
        }
        return valor.tipo as string | undefined;
    }

    /**
     * Verifica se uma expressão nula ou anulável (`inteiro?`, `lógico?` etc.) está
     * sendo atribuída diretamente a um tipo escalar não anulável (issue #1554).
     * @param {SimboloInterface} simbolo O símbolo de destino (para localização do erro).
     * @param {string} tipoDestino O tipo do destino.
     * @param {ConstrutoInterface} valor A expressão atribuída.
     */
    protected verificarAtribuicaoAnulavel(
        simbolo: SimboloInterface,
        tipoDestino: string,
        valor: ConstrutoInterface
    ): void {
        if (!ehTipoEscalarNaoAnulavel(tipoDestino)) {
            return;
        }

        const tipoValor = this.inferirTipoExpressaoParaAnulabilidade(valor);
        if (tipoValor === tipoDeDadosDelegua.NULO) {
            throw this.erro(simbolo, `Tipo '${tipoDestino}' não aceita 'nulo'.`);
        }

        if (tipoValor && ehTipoAnulavel(tipoValor)) {
            throw this.erro(
                simbolo,
                `Tipo '${tipoValor}' não pode ser atribuído a '${tipoDestino}'.`
            );
        }
    }

    protected async seTernario(): Promise<ConstrutoInterface> {
        let expressaoOuCondicao = await this.elvis();

        while (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.INTERROGACAO)) {
            const operador = this.simbolos[this.atual - 1];
            const expressaoEntao = await this.seTernario();
            this.consumir(
                tiposDeSimbolos.DOIS_PONTOS,
                `Esperado dois-pontos após caminho positivo em se ternário. Atual: ${this.simbolos[this.atual].lexema}.`
            );
            const expressaoSenao = await this.seTernario();
            expressaoOuCondicao = new SeTernario(
                this.hashArquivo,
                expressaoOuCondicao,
                expressaoEntao,
                operador,
                expressaoSenao
            );
        }

        return expressaoOuCondicao;
    }

    /**
     * Método que resolve atribuições.
     * @returns Um construto do tipo `Atribuir`, `Conjunto` ou `AtribuicaoPorIndice`.
     */
    /**
     * Processa tuplas, que são expressões separadas por vírgula entre parênteses.
     * Se não houver vírgula, retorna apenas a expressão simples.
     * Sobrescreve o método da base para usar seTernario() em vez de ou().
     */
    override async tupla(): Promise<ConstrutoInterface> {
        // Entre parênteses, uma atribuição pode ser usada como valor: `1 + (x = 6)` (issue #1500).
        let expressao = await this.atribuir();

        // Se não há vírgula, retorna a expressão simples
        if (!this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.VIRGULA)) {
            return expressao;
        }

        // Se há vírgula, então é uma tupla
        const elementos = [expressao];

        do {
            if (this.verificarTipoSimboloAtual(tiposDeSimbolos.PARENTESE_DIREITO)) {
                break;
            }
            elementos.push(await this.seTernario());
        } while (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.VIRGULA));

        return new TuplaN(this.hashArquivo, expressao.linha, elementos);
    }

    /**
     * Método que resolve atribuições.
     * @returns Um construto do tipo `Atribuir`, `Conjunto` ou `AtribuicaoPorIndice`.
     */
    override async atribuir(): Promise<ConstrutoInterface> {
        const expressao = await this.seTernario();

        // Atribuição composta: todo o lado direito é calculado antes da operação, ou seja,
        // `n -= 2 + 3` equivale a `n = n - (2 + 3)`.
        if (
            this.verificarSeSimboloAtualEIgualA(
                tiposDeSimbolos.MAIS_IGUAL,
                tiposDeSimbolos.MENOS_IGUAL,
                tiposDeSimbolos.MULTIPLICACAO_IGUAL,
                tiposDeSimbolos.DIVISAO_IGUAL,
                tiposDeSimbolos.DIVISAO_INTEIRA_IGUAL,
                tiposDeSimbolos.MODULO_IGUAL,
                tiposDeSimbolos.EXPONENCIACAO_IGUAL
            )
        ) {
            const operador = this.simbolos[this.atual - 1];
            const direito = await this.seTernario();
            if (operador.tipo !== tiposDeSimbolos.MAIS_IGUAL) {
                this.verificacaoOperacoesBinariasIlegais(expressao, direito, operador);
            }

            const operacao = new Binario<TipoDeSimboloDelegua>(
                this.hashArquivo,
                expressao,
                operador,
                direito
            );

            if (expressao instanceof AcessoIndiceVariavel) {
                this.verificarElementoModificavel(expressao, operador);
                if (Atribuir.alvoSuportaIndice(expressao.entidadeChamada)) {
                    return new Atribuir(
                        this.hashArquivo,
                        expressao.entidadeChamada,
                        operacao,
                        expressao.indice,
                        operador
                    );
                }

                // Elemento de elemento (`d["a"][0] += 1`), de propriedade (`p.v[0] += 1`)
                // ou de variável de outro tipo: atribuição por índice com operador (issue #1501).
                return new AtribuicaoPorIndice(
                    this.hashArquivo,
                    expressao.linha,
                    expressao.entidadeChamada,
                    expressao.indice,
                    operacao,
                    operador
                );
            }

            return new Atribuir(this.hashArquivo, expressao, operacao, undefined, operador);
        } else if (
            this.verificarSeSimboloAtualEIgualA(
                tiposDeSimbolos.IGUAL,
                tiposDeSimbolos.SETA_ESQUERDA
            )
        ) {
            const igual = this.simbolos[this.atual - 1];
            // Atribuição encadeada, associativa à direita: `x = a = 7` (issue #1500).
            const valor = await this.atribuir();

            switch (expressao.constructor) {
                case Variavel: {
                    const variavelDestino = expressao as Variavel;
                    let tipoDestino: string | undefined;
                    try {
                        tipoDestino = this.pilhaEscopos.obterTipoVariavelPorNome(
                            variavelDestino.simbolo.lexema
                        );
                    } catch (_erro: unknown) {
                        tipoDestino = variavelDestino.tipo;
                    }
                    if (tipoDestino) {
                        this.verificarAtribuicaoAnulavel(
                            variavelDestino.simbolo,
                            tipoDestino,
                            valor
                        );
                    }
                    return new Atribuir(this.hashArquivo, expressao, valor);
                }
                case AcessoMetodoOuPropriedade:
                    const expressaoAcessoMetodoOuPropriedade =
                        expressao as AcessoMetodoOuPropriedade;
                    return new DefinirValor(
                        this.hashArquivo,
                        igual.linha,
                        expressaoAcessoMetodoOuPropriedade.objeto,
                        expressaoAcessoMetodoOuPropriedade.simbolo,
                        valor
                    );
                case AcessoIndiceVariavel:
                    const expressaoAcessoIndiceVariavel = expressao as AcessoIndiceVariavel;
                    return new AtribuicaoPorIndice(
                        this.hashArquivo,
                        expressaoAcessoIndiceVariavel.linha,
                        expressaoAcessoIndiceVariavel.entidadeChamada,
                        expressaoAcessoIndiceVariavel.indice,
                        valor
                    );
            }

            throw this.erro(igual, 'Tarefa de atribuição inválida');
        }

        return expressao;
    }

    /**
     * Declaração para comando `leia`, para ler dados de entrada do usuário.
     * @returns Um objeto da classe `Leia`.
     */
    override async expressaoLeia(): Promise<Leia> {
        const simboloLeia = this.avancarEDevolverAnterior();

        if (this.emAjuda && this.simbolos[this.atual].tipo !== tiposDeSimbolos.PARENTESE_ESQUERDO) {
            return new Leia(simboloLeia, []);
        }

        this.consumir(
            tiposDeSimbolos.PARENTESE_ESQUERDO,
            "Esperado '(' antes dos argumentos em instrução `leia`."
        );

        const argumentos: ConstrutoInterface[] = [];

        if (this.simbolos[this.atual].tipo !== tiposDeSimbolos.PARENTESE_DIREITO) {
            do {
                argumentos.push(await this.expressao());
            } while (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.VIRGULA));
        }

        this.consumir(
            tiposDeSimbolos.PARENTESE_DIREITO,
            "Esperado ')' após os argumentos em instrução `leia`."
        );

        return new Leia(simboloLeia, argumentos);
    }

    override async blocoEscopo(): Promise<Array<Declaracao>> {
        this.pilhaEscopos.empilhar(new InformacaoEscopo());

        // Corpo de função ou de método: os parâmetros pertencem a este escopo.
        if (this.escopoParametrosPendente !== undefined) {
            for (const [nome, informacao] of Object.entries(
                this.escopoParametrosPendente.elementosSintaticos
            )) {
                this.pilhaEscopos.definirInformacoesVariavel(nome, informacao);
            }
            this.escopoParametrosPendente = undefined;
        }

        // Funções declaradas no bloco podem ser chamadas antes da declaração,
        // inclusive por outras funções do mesmo bloco (issue #1508).
        this.predeclararFuncoes(this.atual);

        let declaracoes: Array<Declaracao> = [];

        while (
            !this.verificarTipoSimboloAtual(tiposDeSimbolos.CHAVE_DIREITA) &&
            !this.estaNoFinal()
        ) {
            const retornoDeclaracao = await this.resolverDeclaracaoForaDeBloco();
            if (Array.isArray(retornoDeclaracao)) {
                declaracoes = declaracoes.concat(retornoDeclaracao);
            } else if (retornoDeclaracao != null) {
                declaracoes.push(retornoDeclaracao as Declaracao);
            }
        }

        this.consumir(tiposDeSimbolos.CHAVE_DIREITA, "Esperado '}' após o bloco.");

        this.pilhaEscopos.removerUltimo();
        this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.PONTO_E_VIRGULA);

        return declaracoes;
    }

    /**
     * Resolve o corpo de um laço de repetição. Conforme a gramática, o corpo
     * pode ser um bloco (`{ ... }`) ou uma única declaração, como em
     * `para (var i = 0; i < 10; i++) x += i`. Uma declaração única é
     * envolvida em um bloco, para que o restante do pipeline receba
     * sempre um `Bloco`.
     */
    protected async corpoLacoRepeticao(): Promise<Bloco> {
        if (this.verificarTipoSimboloAtual(tiposDeSimbolos.CHAVE_ESQUERDA)) {
            return await this.declaracaoBloco();
        }

        const simboloInicio = this.simbolos[this.atual];
        this.pilhaEscopos.empilhar(new InformacaoEscopo());
        try {
            const retornoDeclaracao = await this.resolverDeclaracaoForaDeBloco();
            const declaracoes: Declaracao[] = Array.isArray(retornoDeclaracao)
                ? retornoDeclaracao
                : retornoDeclaracao != null
                  ? [retornoDeclaracao as Declaracao]
                  : [];
            return new Bloco(this.hashArquivo, Number(simboloInicio.linha), declaracoes);
        } finally {
            this.pilhaEscopos.removerUltimo();
        }
    }

    protected declaracaoComentarioMultilinha(): Comentario {
        let simboloComentario: SimboloInterface;
        const conteudos: string[] = [];
        do {
            simboloComentario = this.avancarEDevolverAnterior();
            conteudos.push(simboloComentario.literal);
        } while (this.verificarTipoSimboloAtual(tiposDeSimbolos.LINHA_COMENTARIO));

        return new Comentario(
            simboloComentario.hashArquivo,
            simboloComentario.linha,
            conteudos,
            true
        );
    }

    protected declaracaoComentarioUmaLinha(): Comentario {
        const simboloComentario = this.avancarEDevolverAnterior();
        return new Comentario(
            simboloComentario.hashArquivo,
            simboloComentario.linha,
            simboloComentario.literal,
            false
        );
    }

    override declaracaoContinua(): Continua {
        if (this.blocos < 1) {
            throw this.erro(
                this.simbolos[this.atual - 1],
                "'continua' precisa estar em um laço de repetição."
            );
        }

        // Ponto-e-vírgula é opcional aqui.
        this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.PONTO_E_VIRGULA);
        return new Continua(this.simbolos[this.atual - 1]);
    }

    protected async logicaComumEnquanto() {
        const condicao = await this.expressao();
        const corpo: Bloco = await this.corpoLacoRepeticao();

        return {
            condicao,
            corpo,
        };
    }

    override async declaracaoEnquanto(): Promise<Enquanto> {
        try {
            this.blocos += 1;

            const { condicao, corpo } = await this.logicaComumEnquanto();

            return new Enquanto(condicao, corpo);
        } finally {
            this.blocos -= 1;
        }
    }

    /**
     * Avança até o próximo `caso`, `padrao` ou `}` do `escolha` atual, ignorando
     * os que estiverem dentro de blocos aninhados (issue #1534).
     */
    protected sincronizarEscolha(): void {
        let profundidade = 0;
        while (!this.estaNoFinal()) {
            const tipo = this.simbolos[this.atual].tipo;
            if (profundidade === 0 && [tiposDeSimbolos.CASO, tiposDeSimbolos.PADRAO, tiposDeSimbolos.CHAVE_DIREITA].includes(tipo)) {
                return;
            }

            if (tipo === tiposDeSimbolos.CHAVE_ESQUERDA) {
                profundidade++;
            } else if (tipo === tiposDeSimbolos.CHAVE_DIREITA) {
                profundidade--;
            }

            this.avancarEDevolverAnterior();
        }
    }

    protected async declaracaoEscolha(): Promise<Escolha> {
        try {
            this.blocos += 1;

            const condicao = await this.expressao();
            this.consumir(
                tiposDeSimbolos.CHAVE_ESQUERDA,
                "Esperado '{' antes do escopo do 'escolha'."
            );

            const caminhos = [];
            let caminhoPadrao = null;
            let escopoFechado = false;
            while (!this.estaNoFinal()) {
                if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.CHAVE_DIREITA)) {
                    escopoFechado = true;
                    break;
                }

                if (
                    this.simbolos[this.atual].tipo === tiposDeSimbolos.COMENTARIO ||
                    this.simbolos[this.atual].tipo === tiposDeSimbolos.LINHA_COMENTARIO
                ) {
                    this.avancarEDevolverAnterior();
                    continue;
                }

                if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.CASO)) {
                    const caminhoCondicoes = [await this.expressao()];
                    this.consumir(tiposDeSimbolos.DOIS_PONTOS, "Esperado ':' após o 'caso'.");

                    while (this.verificarTipoSimboloAtual(tiposDeSimbolos.CASO)) {
                        this.avancarEDevolverAnterior();
                        caminhoCondicoes.push(await this.expressao());
                        this.consumir(
                            tiposDeSimbolos.DOIS_PONTOS,
                            "Esperado ':' após declaração do 'caso'."
                        );
                    }

                    let declaracoes: Declaracao[] = [];
                    do {
                        const retornoDeclaracao = await this.resolverDeclaracao();
                        if (Array.isArray(retornoDeclaracao)) {
                            declaracoes = declaracoes.concat(retornoDeclaracao);
                        } else {
                            declaracoes.push(retornoDeclaracao as Declaracao);
                        }
                    } while (
                        !this.verificarTipoSimboloAtual(tiposDeSimbolos.CASO) &&
                        !this.verificarTipoSimboloAtual(tiposDeSimbolos.PADRAO) &&
                        !this.verificarTipoSimboloAtual(tiposDeSimbolos.CHAVE_DIREITA) &&
                        !this.estaNoFinal()
                    );

                    caminhos.push({
                        condicoes: caminhoCondicoes,
                        declaracoes,
                    });
                } else if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.PADRAO)) {
                    if (caminhoPadrao !== null) {
                        const excecao = new ErroAvaliadorSintatico(
                            this.simbolos[this.atual],
                            "Você só pode ter um 'padrao' em cada declaração de 'escolha'."
                        );
                        this.erros.push(excecao);
                        throw excecao;
                    }

                    this.consumir(
                        tiposDeSimbolos.DOIS_PONTOS,
                        "Esperado ':' após declaração do 'padrao'."
                    );

                    // Declarações como `var` podem devolver uma lista (issue #1504).
                    let declaracoes: Declaracao[] = [];
                    do {
                        const retornoDeclaracao = await this.resolverDeclaracao();
                        if (Array.isArray(retornoDeclaracao)) {
                            declaracoes = declaracoes.concat(retornoDeclaracao);
                        } else {
                            declaracoes.push(retornoDeclaracao as Declaracao);
                        }
                    } while (
                        !this.verificarTipoSimboloAtual(tiposDeSimbolos.CASO) &&
                        !this.verificarTipoSimboloAtual(tiposDeSimbolos.PADRAO) &&
                        !this.verificarTipoSimboloAtual(tiposDeSimbolos.CHAVE_DIREITA) &&
                        !this.estaNoFinal()
                    );

                    caminhoPadrao = {
                        declaracoes,
                    };
                } else {
                    // Qualquer outra coisa antes de um `caso` ou `padrao` é um erro.
                    // Sem ele, o laço não avançava (issue #1504). O erro é registrado e
                    // a avaliação continua no próximo `caso`, `padrao` ou `}` do `escolha`,
                    // sem erros em cascata (issue #1534).
                    this.erros.push(
                        this.erro(
                            this.simbolos[this.atual],
                            "Esperado 'caso' ou 'padrao' no escopo do 'escolha'."
                        )
                    );
                    this.sincronizarEscolha();
                }
            }

            if (!escopoFechado) {
                throw this.erro(this.simbolos[this.atual - 1], "Esperado '}' ao final do 'escolha'.");
            }

            return new Escolha(condicao, caminhos, caminhoPadrao as CaminhoEscolha);
        } finally {
            this.blocos -= 1;
        }
    }

    override async declaracaoEscreva(): Promise<Escreva> {
        const simboloAtual = this.simbolos[this.atual];

        this.consumir(
            tiposDeSimbolos.PARENTESE_ESQUERDO,
            "Esperado '(' antes dos valores em escreva."
        );

        const argumentos: ConstrutoInterface[] = [];

        if (!this.verificarTipoSimboloAtual(tiposDeSimbolos.PARENTESE_DIREITO)) {
            do {
                argumentos.push(await this.expressao());
            } while (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.VIRGULA));
        }

        this.consumir(
            tiposDeSimbolos.PARENTESE_DIREITO,
            "Esperado ')' após os valores em escreva."
        );

        // Ponto-e-vírgula é opcional aqui.
        this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.PONTO_E_VIRGULA);

        return new Escreva(Number(simboloAtual.linha), simboloAtual.hashArquivo, argumentos);
    }

    protected async declaracaoExpressao(): Promise<Expressao> {
        // Se há decoradores a serem adicionados aqui, obtemo-los agora,
        // para evitar que outros passos recursivos peguem-los antes.
        const decoradores = Array.from(this.pilhaDecoradores);
        this.pilhaDecoradores = [];

        let expressao = await this.expressao();

        // Uma variável seguida de vírgula, no início de uma declaração, inicia
        // uma atribuição múltipla: `a, b = 10, 20` (issue #1508).
        if (expressao instanceof Variavel && this.verificarTipoSimboloAtual(tiposDeSimbolos.VIRGULA)) {
            expressao = await this.atribuicaoMultipla(expressao);
        }

        // Ponto-e-vírgula é opcional aqui.
        this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.PONTO_E_VIRGULA);
        return new Expressao(expressao, decoradores);
    }

    /**
     * Atribuição múltipla a variáveis já declaradas, como em `a, b = 10, 20`.
     * A primeira variável já foi analisada; o símbolo atual é a vírgula.
     * @param {Variavel} primeiroAlvo A primeira variável.
     * @returns {AtribuicaoMultipla} A atribuição múltipla.
     */
    protected async atribuicaoMultipla(primeiroAlvo: Variavel): Promise<AtribuicaoMultipla> {
        const alvos: Variavel[] = [primeiroAlvo];
        while (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.VIRGULA)) {
            const alvo = await this.primario();
            if (!(alvo instanceof Variavel)) {
                throw this.erro(
                    this.simbolos[this.atual - 1],
                    'Atribuição múltipla aceita apenas variáveis à esquerda do igual.'
                );
            }

            alvos.push(alvo);
        }

        if (
            !this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.IGUAL, tiposDeSimbolos.SETA_ESQUERDA)
        ) {
            throw this.erro(
                this.simbolos[this.atual],
                "Esperado '=' após as variáveis da atribuição múltipla."
            );
        }

        const simboloOperador = this.simbolos[this.atual - 1];
        const valores: ConstrutoInterface[] = [];
        do {
            valores.push(await this.seTernario());
        } while (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.VIRGULA));

        if (alvos.length !== valores.length) {
            throw this.erro(
                simboloOperador,
                'Quantidade de identificadores à esquerda do igual é diferente da quantidade de valores à direita.'
            );
        }

        return new AtribuicaoMultipla(this.hashArquivo, alvos, valores, simboloOperador);
    }

    protected async declaracaoFalhar(): Promise<Falhar> {
        const simboloFalha: SimboloInterface = this.simbolos[this.atual - 1];
        const expressaoFalha = await this.expressao();
        return new Falhar(simboloFalha, expressaoFalha);
    }

    protected async declaracaoAssercao(): Promise<Se> {
        const simboloAssercao: SimboloInterface = this.simbolos[this.atual - 1];
        let condicao: ConstrutoInterface;
        let mensagemFalha: ConstrutoInterface;

        if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.PARENTESE_ESQUERDO)) {
            condicao = await this.expressao();

            if (this.verificarTipoSimboloAtual(tiposDeSimbolos.VIRGULA)) {
                this.avancarEDevolverAnterior();
                mensagemFalha = await this.expressao();

                if (this.verificarTipoSimboloAtual(tiposDeSimbolos.VIRGULA)) {
                    throw this.erro(
                        this.simbolos[this.atual],
                        "'asserção' aceita apenas condição obrigatória e mensagem opcional."
                    );
                }
            } else {
                mensagemFalha = new Literal(
                    simboloAssercao.hashArquivo,
                    Number(simboloAssercao.linha),
                    'A asserção falhou.',
                    'texto',
                    '"'
                );
            }

            this.consumir(
                tiposDeSimbolos.PARENTESE_DIREITO,
                "Esperado ')' após argumentos de 'asserção'."
            );
        } else {
            condicao = await this.expressao();

            if (this.verificarTipoSimboloAtual(tiposDeSimbolos.VIRGULA)) {
                throw this.erro(
                    this.simbolos[this.atual],
                    "Mensagem em 'asserção' exige uso de parênteses."
                );
            }

            mensagemFalha = new Literal(
                simboloAssercao.hashArquivo,
                Number(simboloAssercao.linha),
                'A asserção falhou.',
                'texto',
                '"'
            );
        }

        this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.PONTO_E_VIRGULA);

        const simboloNao = new Simbolo(
            tiposDeSimbolos.NEGACAO,
            'nao',
            null,
            Number(simboloAssercao.linha),
            simboloAssercao.hashArquivo,
            simboloAssercao.colunaInicio,
            simboloAssercao.colunaFim
        );

        const condicaoNegada = new Unario(
            simboloAssercao.hashArquivo,
            simboloNao,
            condicao,
            'ANTES'
        );

        const declaracaoFalhar = new Falhar(simboloAssercao, mensagemFalha);
        const blocoFalha = new Bloco(simboloAssercao.hashArquivo, Number(simboloAssercao.linha), [
            declaracaoFalhar,
        ]);

        return new Se(condicaoNegada, blocoFalha);
    }

    protected async logicaComumFazer() {
        const caminhoFazer: Bloco = await this.corpoLacoRepeticao();
        this.consumir(
            tiposDeSimbolos.ENQUANTO,
            "Esperado declaração do 'enquanto' após o escopo do 'fazer'."
        );
        const condicaoEnquanto = await this.expressao();
        this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.PONTO_E_VIRGULA);

        return {
            caminhoFazer,
            condicaoEnquanto,
        };
    }

    protected async declaracaoFazer(simboloFazer: SimboloInterface): Promise<Fazer> {
        try {
            this.blocos += 1;

            const { caminhoFazer, condicaoEnquanto } = await this.logicaComumFazer();
            return new Fazer(
                simboloFazer.hashArquivo,
                Number(simboloFazer.linha),
                caminhoFazer,
                condicaoEnquanto
            );
        } finally {
            this.blocos -= 1;
        }
    }

    /**
     * Consome o sufixo `para re-exportacao` de uma importação, se presente na
     * mesma linha do caminho do módulo (um `para` na linha seguinte é um laço).
     * Aceita `re-exportacao`, `re-exportação`, `reexportacao` e `reexportação`.
     * @returns Se o sufixo estava presente.
     */
    protected consumirSufixoReexportacao(simboloCaminho: SimboloInterface): boolean {
        const simboloPara = this.simbolos[this.atual];
        if (simboloPara?.tipo !== tiposDeSimbolos.PARA || simboloPara.linha !== simboloCaminho?.linha) {
            return false;
        }

        const ehExportacao = (simbolo: SimboloInterface | undefined) =>
            simbolo?.tipo === tiposDeSimbolos.IDENTIFICADOR && ['exportacao', 'exportação'].includes(simbolo.lexema);
        const primeiro = this.simbolos[this.atual + 1];
        const segundo = this.simbolos[this.atual + 2];
        const terceiro = this.simbolos[this.atual + 3];

        if (
            primeiro?.tipo === tiposDeSimbolos.IDENTIFICADOR &&
            ['reexportacao', 'reexportação'].includes(primeiro.lexema)
        ) {
            this.atual += 2;
            return true;
        }
        if (
            primeiro?.tipo === tiposDeSimbolos.IDENTIFICADOR &&
            primeiro.lexema === 're' &&
            segundo?.tipo === tiposDeSimbolos.SUBTRACAO &&
            ehExportacao(terceiro)
        ) {
            this.atual += 4;
            return true;
        }

        throw this.erro(simboloPara, "Esperado 're-exportacao' após 'para' em declaração de importação.");
    }

    /**
     * O símbolo é emitido aqui para fins de formatação, mas este método é
     * sobrescrito em `delegua-node`.
     * @returns {Importar} Uma declaração `Importar`.
     */
    declaracaoImportar(): Promise<Importar> {
        let identificadorDeTudo: SimboloInterface | null = null;
        const elementosImportacao: SimboloInterface[] = [];

        switch (this.simbolos[this.atual].tipo) {
            case tiposDeSimbolos.TUDO:
                this.avancarEDevolverAnterior();
                this.consumir(
                    tiposDeSimbolos.COMO,
                    "Esperado 'como' após 'tudo' em declaração de importação."
                );
                identificadorDeTudo = this.consumir(
                    tiposDeSimbolos.IDENTIFICADOR,
                    "Esperado identificador após 'como' em declaração de importação de 'tudo'."
                );
                break;
            case tiposDeSimbolos.CHAVE_ESQUERDA:
                this.avancarEDevolverAnterior();

                do {
                    const identificadorImportacao = this.consumir(
                        tiposDeSimbolos.IDENTIFICADOR,
                        'Esperado identificador de elemento a ser importado.'
                    );
                    elementosImportacao.push(identificadorImportacao);
                } while (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.VIRGULA));

                this.consumir(
                    tiposDeSimbolos.CHAVE_DIREITA,
                    "Esperado '}' após lista de elementos a serem importados."
                );
                break;
            default:
                throw this.erro(
                    this.simbolos[this.atual],
                    "Esperado ou palavra reservada 'tudo' ou abertura de chaves após palavra reservada 'importar'."
                );
        }

        this.consumir(
            tiposDeSimbolos.DE,
            "Esperado 'de' após identificador em declaração de importação de 'tudo'."
        );
        let construtoCaminhoModulo: ConstrutoInterface;
        switch (this.simbolos[this.atual].tipo) {
            case tiposDeSimbolos.TEXTO:
                const simboloCaminhoModulo = this.avancarEDevolverAnterior();
                construtoCaminhoModulo = new Literal(
                    simboloCaminhoModulo.hashArquivo,
                    Number(simboloCaminhoModulo.linha),
                    simboloCaminhoModulo.literal
                );
                break;
            case tiposDeSimbolos.IDENTIFICADOR:
                const identificadorModulo = this.avancarEDevolverAnterior();
                construtoCaminhoModulo = new Literal(
                    identificadorModulo.hashArquivo,
                    Number(identificadorModulo.linha),
                    identificadorModulo.lexema
                );

                break;
            default:
                throw this.erro(
                    this.simbolos[this.atual],
                    'Esperado caminho do módulo como texto ou identificador em declaração de importação.'
                );
        }

        const importar = new Importar(construtoCaminhoModulo);
        importar.paraReexportacao = this.consumirSufixoReexportacao(this.simbolos[this.atual - 1]);
        if (identificadorDeTudo !== null) {
            importar.simboloTudo = identificadorDeTudo;
            this.pilhaEscopos.definirInformacoesVariavel(
                identificadorDeTudo.lexema,
                new InformacaoElementoSintatico(identificadorDeTudo.lexema, 'módulo')
            );
        } else {
            importar.elementosImportacao = elementosImportacao;
            for (const elemento of elementosImportacao) {
                this.pilhaEscopos.definirInformacoesVariavel(
                    elemento.lexema,
                    new InformacaoElementoSintatico(elemento.lexema, 'qualquer')
                );
            }
        }

        return Promise.resolve(importar);
    }

    override async declaracaoPara(): Promise<Para | ParaCada> {
        try {
            const simboloPara: SimboloInterface = this.simbolos[this.atual - 1];
            this.blocos += 1;

            if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.CADA)) {
                return await this.declaracaoParaCada(simboloPara);
            }

            return await this.declaracaoParaTradicional(simboloPara);
        } finally {
            this.blocos -= 1;
        }
    }

    protected async logicaParaCadaDicionario(simboloPara: SimboloInterface) {
        this.avancarEDevolverAnterior(); // chave esquerda
        const nomeVariavelChave = this.consumir(
            tiposDeSimbolos.IDENTIFICADOR,
            "Esperado identificador de variável para chave de iteração, em instrução 'para cada'."
        );
        this.consumir(
            tiposDeSimbolos.VIRGULA,
            "Esperado vírgula após nome de variável para chave de iteração, em instrução 'para cada'."
        );
        const nomeVariavelValor = this.consumir(
            tiposDeSimbolos.IDENTIFICADOR,
            "Esperado identificador de variável para valor de iteração, em instrução 'para cada'."
        );
        this.consumir(
            tiposDeSimbolos.CHAVE_DIREITA,
            "Esperado chave direita após nome de variável para valor de iteração, em instrução 'para cada'."
        );

        if (!this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.DE, tiposDeSimbolos.EM)) {
            throw this.erro(
                this.simbolos[this.atual],
                "Esperado palavras reservadas 'em' ou 'de' após variável de iteração em instrução 'para cada'."
            );
        }

        const dicionario = await this.expressao();
        if (!dicionario.hasOwnProperty('tipo')) {
            throw this.erro(
                simboloPara,
                `Variável ou constante em 'para cada' não parece ser um dicionário.`
            );
        }

        const tipoDicionario = (dicionario as any).tipo as string;
        if (!ehTipoDicionario(tipoDicionario) && tipoDicionario !== 'qualquer') {
            throw this.erro(
                simboloPara,
                `Variável ou constante em 'para cada' não é um dicionário. Tipo resolvido: ${tipoDicionario}.`
            );
        }

        this.pilhaEscopos.definirInformacoesVariavel(
            nomeVariavelChave.lexema,
            new InformacaoElementoSintatico(nomeVariavelChave.lexema, 'qualquer')
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            nomeVariavelValor.lexema,
            new InformacaoElementoSintatico(nomeVariavelValor.lexema, 'qualquer')
        );
        const corpo: Bloco = await this.corpoLacoRepeticao();

        return {
            nomeVariavelChave,
            nomeVariavelValor,
            dicionario,
            corpo,
        };
    }

    protected async declaracaoParaCadaDicionario(simboloPara: SimboloInterface) {
        const { nomeVariavelChave, nomeVariavelValor, dicionario, corpo } =
            await this.logicaParaCadaDicionario(simboloPara);

        return new ParaCada(
            this.hashArquivo,
            Number(simboloPara.linha),
            new Dupla(
                new Literal(this.hashArquivo, Number(simboloPara.linha), nomeVariavelChave.lexema),
                new Literal(this.hashArquivo, Number(simboloPara.linha), nomeVariavelValor.lexema)
            ),
            dicionario,
            corpo
        );
    }

    protected async logicaComumParaCadaVetor(simboloPara: SimboloInterface) {
        const nomeVariavelIteracao = this.avancarEDevolverAnterior();
        const variavelIteracao = new Variavel(this.hashArquivo, nomeVariavelIteracao);

        if (!this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.DE, tiposDeSimbolos.EM)) {
            throw this.erro(
                this.simbolos[this.atual],
                "Esperado palavras reservadas 'em' ou 'de' após variável de iteração em instrução 'para cada'."
            );
        }

        let vetorOuDicionario = await this.expressao();

        // Quando o iterável é um acesso a índice de dicionário, o tipo dos elementos
        // não é determinável estaticamente — assume-se 'qualquer[]' para não bloquear a iteração.
        let tipoVetor: string;
        if (
            vetorOuDicionario.constructor === AcessoIndiceVariavel &&
            ehTipoDicionario((vetorOuDicionario as AcessoIndiceVariavel).entidadeChamada.tipo)
        ) {
            tipoVetor = 'qualquer[]';
        } else {
            tipoVetor = this.resolverTipoIteravel(vetorOuDicionario) || 'qualquer';
        }

        if (
            !tipoVetor.endsWith('[]') &&
            !ehTipoDicionario(tipoVetor) &&
            !['qualquer', 'texto', 'vetor', 'tupla'].includes(tipoVetor)
        ) {
            throw this.erro(
                simboloPara,
                `Variável ou constante em 'para cada' não é iterável. Tipo resolvido: ${tipoVetor}.`
            );
        }

        let tipoVariavelIteracao = 'qualquer';
        if (tipoVetor.endsWith('[]')) {
            tipoVariavelIteracao = tipoVetor.slice(0, -2);
        }

        this.pilhaEscopos.definirInformacoesVariavel(
            nomeVariavelIteracao.lexema,
            new InformacaoElementoSintatico(nomeVariavelIteracao.lexema, tipoVariavelIteracao)
        );
        const corpo: Bloco = await this.corpoLacoRepeticao();

        return {
            variavelIteracao,
            vetor: vetorOuDicionario,
            corpo,
        };
    }

    protected async declaracaoParaCadaVetor(simboloPara: SimboloInterface) {
        const { variavelIteracao, vetor, corpo } = await this.logicaComumParaCadaVetor(simboloPara);

        return new ParaCada(
            this.hashArquivo,
            Number(simboloPara.linha),
            variavelIteracao,
            vetor,
            corpo
        );
    }

    protected async declaracaoParaCada(simboloPara: SimboloInterface): Promise<ParaCada> {
        if (this.verificarTipoSimboloAtual(tiposDeSimbolos.IDENTIFICADOR)) {
            return await this.declaracaoParaCadaVetor(simboloPara);
        }

        if (this.verificarTipoSimboloAtual(tiposDeSimbolos.CHAVE_ESQUERDA)) {
            return await this.declaracaoParaCadaDicionario(simboloPara);
        }

        throw this.erro(
            simboloPara,
            'Identificador de iteração deve ser ou um par chave-valor, ou um nome de variável.'
        );
    }

    protected async logicaComumPara() {
        const comParenteses = this.verificarSeSimboloAtualEIgualA(
            tiposDeSimbolos.PARENTESE_ESQUERDO
        );

        let inicializador: Var | Var[] | Expressao | Const[] | null;
        if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.PONTO_E_VIRGULA)) {
            inicializador = null;
        } else if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.VARIAVEL)) {
            inicializador = await this.declaracaoDeVariaveis();
        } else if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.CONSTANTE)) {
            inicializador = await this.declaracaoDeConstantes();
        } else {
            inicializador = await this.declaracaoExpressao();
        }

        let condicao = null;
        if (!this.verificarTipoSimboloAtual(tiposDeSimbolos.PONTO_E_VIRGULA)) {
            condicao = await this.expressao();
        }

        // Ponto-e-vírgula é opcional aqui.
        this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.PONTO_E_VIRGULA);

        let incrementar = null;
        if (!this.verificarTipoSimboloAtual(tiposDeSimbolos.PARENTESE_DIREITO)) {
            incrementar = await this.expressao();
            this.verificarSeSimboloAtualEIgualA(
                tiposDeSimbolos.INCREMENTAR,
                tiposDeSimbolos.DECREMENTAR
            );
        }

        if (comParenteses) {
            this.consumir(
                tiposDeSimbolos.PARENTESE_DIREITO,
                "Esperado ')' após cláusulas de inicialização, condição e incremento."
            );
        }

        const corpo: Bloco = comParenteses
            ? await this.corpoLacoRepeticao()
            : await this.declaracaoBloco();

        return {
            inicializador,
            condicao,
            incrementar,
            corpo,
            comParenteses,
        };
    }

    protected async declaracaoParaTradicional(simboloPara: SimboloInterface): Promise<Para> {
        const { inicializador, condicao, incrementar, corpo, comParenteses } =
            await this.logicaComumPara();

        return new Para(
            this.hashArquivo,
            Number(simboloPara.linha),
            inicializador as Expressao,
            condicao as ConstrutoInterface,
            incrementar as ConstrutoInterface,
            corpo,
            comParenteses
        );
    }

    /**
     * Analisa o bloco de uma função ou método registrando o tipo de retorno
     * declarado, para `retorna { campo: valor }`.
     */
    protected async blocoComTipoRetorno(tipoRetorno: string): Promise<Declaracao[]> {
        this.pilhaTiposRetorno.push(tipoRetorno);
        try {
            return await this.blocoEscopo();
        } finally {
            this.pilhaTiposRetorno.pop();
        }
    }

    /**
     * Classe que a função em análise declara devolver, quando o tipo de retorno
     * tem nome de classe (inicial maiúscula). A classe pode não ser conhecida
     * ainda (por exemplo, importada sem resolução de módulos).
     */
    protected tipoRetornoClasseAtual(): string | undefined {
        const tipo = this.pilhaTiposRetorno[this.pilhaTiposRetorno.length - 1];
        if (!tipo || !/^[A-ZÀ-Ý]/.test(tipo) || tipo.endsWith('[]')) {
            return undefined;
        }
        // A classe cujo corpo está em análise ainda está pré-registrada, sem
        // ser uma `Classe`: um método dela pode devolver a própria classe.
        if (tipo === this.nomeClasseAtualEmAnalise) {
            return tipo;
        }
        const declaracao = this.tiposDefinidosEmCodigo[tipo];
        if (declaracao !== undefined && !(declaracao instanceof Classe)) {
            return undefined;
        }
        return tipo;
    }

    /**
     * `retorna {` inicia um retorno estruturado quando a função devolve uma
     * classe e o bloco é vazio ou começa com `identificador:`. Do contrário,
     * `{` segue sendo um dicionário.
     */
    protected iniciaRetornoEstruturado(): boolean {
        if (this.simbolos[this.atual]?.tipo !== tiposDeSimbolos.CHAVE_ESQUERDA || !this.tipoRetornoClasseAtual()) {
            return false;
        }
        let indice = this.atual + 1;
        while (this.simbolos[indice]?.tipo === tiposDeSimbolos.COMENTARIO) {
            indice++;
        }
        const primeiro = this.simbolos[indice];
        if (primeiro?.tipo === tiposDeSimbolos.CHAVE_DIREITA) {
            return true;
        }
        return (
            primeiro?.tipo === tiposDeSimbolos.IDENTIFICADOR &&
            this.simbolos[indice + 1]?.tipo === tiposDeSimbolos.DOIS_PONTOS
        );
    }

    /**
     * `retorna { campo: valor, ... }` em função que devolve a classe `T` é a
     * construção `T(...)`. Os valores são passados ao construtor pelos nomes
     * dos seus parâmetros quando a classe é conhecida; sem construtor conhecido,
     * na ordem escrita.
     */
    protected async construtoRetornoEstruturado(): Promise<Chamada> {
        const nomeClasse = this.tipoRetornoClasseAtual() as string;
        const simboloAbertura = this.consumir(tiposDeSimbolos.CHAVE_ESQUERDA, "Esperado '{'.");
        const campos: SimboloInterface[] = [];
        const valores: ConstrutoInterface[] = [];

        this.pularComentarios();
        while (!this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.CHAVE_DIREITA)) {
            const campo = this.consumir(
                tiposDeSimbolos.IDENTIFICADOR,
                `Esperado nome de campo de '${nomeClasse}' no retorno estruturado.`
            );
            if (campos.some((c) => c.lexema === campo.lexema)) {
                throw this.erro(campo, `Campo '${campo.lexema}' repetido no retorno estruturado.`);
            }
            this.consumir(tiposDeSimbolos.DOIS_PONTOS, "Esperado ':' entre campo e valor.");
            this.pularComentarios();
            campos.push(campo);
            valores.push(await this.atribuir());
            this.pularComentarios();
            if (!this.verificarTipoSimboloAtual(tiposDeSimbolos.CHAVE_DIREITA)) {
                this.consumir(tiposDeSimbolos.VIRGULA, 'Esperado vírgula antes do próximo campo.');
            }
            this.pularComentarios();
        }

        const argumentos = this.ordenarArgumentosRetornoEstruturado(nomeClasse, campos, valores);
        const simboloClasse: SimboloInterface = {
            ...simboloAbertura,
            tipo: tiposDeSimbolos.IDENTIFICADOR,
            lexema: nomeClasse,
            literal: null,
        };
        const chamada = new Chamada(
            this.hashArquivo,
            new Variavel(this.hashArquivo, simboloClasse, nomeClasse),
            argumentos
        );
        chamada.tipo = nomeClasse;
        chamada.literalEstruturado = { campos, valores };
        return chamada;
    }

    protected ordenarArgumentosRetornoEstruturado(
        nomeClasse: string,
        campos: SimboloInterface[],
        valores: ConstrutoInterface[]
    ): ConstrutoInterface[] {
        const classe = this.tiposDefinidosEmCodigo[nomeClasse];
        // Um método que devolve a própria classe ainda não a tem registrada:
        // usa os métodos já analisados (o construtor costuma vir primeiro).
        const metodosClasse =
            classe instanceof Classe
                ? classe.metodos
                : nomeClasse === this.nomeClasseAtualEmAnalise
                  ? this.metodosClasseAtualEmAnalise
                  : undefined;
        const construtor = metodosClasse?.find((m) => m.simbolo.lexema === 'construtor');
        if (!construtor) {
            return valores;
        }

        const parametros = construtor.funcao.parametros || [];
        const nomesParametros = parametros.map((p) => p.nome.lexema);
        // Erros aqui são registrados, não lançados: o literal já foi consumido e
        // a análise do restante da função segue alinhada.
        const camposDesconhecidos = campos.filter((campo) => !nomesParametros.includes(campo.lexema));
        for (const campo of camposDesconhecidos) {
            this.erros.push(
                this.erro(
                    campo,
                    `O construtor de '${nomeClasse}' não tem parâmetro '${campo.lexema}'. Parâmetros: ${nomesParametros.join(', ') || 'nenhum'}.`
                )
            );
        }
        if (camposDesconhecidos.length > 0) {
            return valores;
        }

        const argumentos: ConstrutoInterface[] = [];
        for (const parametro of parametros) {
            const indice = campos.findIndex((c) => c.lexema === parametro.nome.lexema);
            if (indice < 0) {
                const informadoDepois = campos.find(
                    (c) => nomesParametros.indexOf(c.lexema) > nomesParametros.indexOf(parametro.nome.lexema)
                );
                if (informadoDepois || parametro.valorPadrao === undefined) {
                    this.erros.push(
                        this.erro(
                            informadoDepois ?? campos[campos.length - 1] ?? this.simbolos[this.atual - 1],
                            `Falta o campo '${parametro.nome.lexema}' no retorno estruturado de '${nomeClasse}'.`
                        )
                    );
                    return valores;
                }
                break;
            }
            argumentos.push(valores[indice]);
        }
        return argumentos;
    }

    override async declaracaoRetorna(): Promise<Retorna> {
        const simboloChave = this.simbolos[this.atual - 1];
        const simboloAtual = this.simbolos[this.atual];

        let valor: ConstrutoInterface;

        if (simboloAtual && this.iniciaRetornoEstruturado()) {
            valor = await this.construtoRetornoEstruturado();
        } else if (simboloAtual && simbolosInicioExpressao.has(simboloAtual.tipo)) {
            valor = await this.expressao();
        }

        // Ponto-e-vírgula é opcional aqui.
        this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.PONTO_E_VIRGULA);

        return new Retorna(simboloChave, valor as ConstrutoInterface);
    }

    override async declaracaoSe(): Promise<Se> {
        const condicao = await this.expressao();

        const caminhoEntao: Declaracao = (await this.resolverDeclaracao()) as Declaracao;

        let caminhoSenao: Declaracao | undefined = undefined;
        if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.SENAO, tiposDeSimbolos.SENÃO)) {
            caminhoSenao = (await this.resolverDeclaracao()) as Declaracao;
        }

        return new Se(condicao, caminhoEntao, [], caminhoSenao);
    }

    override declaracaoSustar(): Sustar {
        if (this.blocos < 1) {
            throw this.erro(
                this.simbolos[this.atual - 1],
                "'sustar' ou 'pausa' deve estar dentro de um laço de repetição."
            );
        }

        // Ponto-e-vírgula é opcional aqui.
        this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.PONTO_E_VIRGULA);
        return new Sustar(this.simbolos[this.atual - 1]);
    }

    override async declaracaoTente(): Promise<Tente> {
        const simboloTente: SimboloInterface = this.simbolos[this.atual - 1];
        this.consumir(tiposDeSimbolos.CHAVE_ESQUERDA, "Esperado '{' após a declaração 'tente'.");

        const blocoTente: any[] = await this.blocoEscopo();

        const blocosPegue: BlocoPegue[] = [];
        while (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.PEGUE)) {
            let parametro: SimboloInterface | undefined;
            let tipoExcecao: SimboloInterface | undefined;

            let temParenteses = false;
            if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.PARENTESE_ESQUERDO)) {
                temParenteses = true;
            }

            if (this.simbolos[this.atual].tipo !== tiposDeSimbolos.CHAVE_ESQUERDA) {
                parametro = this.consumir(
                    tiposDeSimbolos.IDENTIFICADOR,
                    "Esperado nome do parâmetro em bloco 'pegue'."
                ) as SimboloInterface;

                this.pilhaEscopos.definirInformacoesVariavel(
                    parametro.lexema,
                    new InformacaoElementoSintatico(parametro.lexema, 'qualquer')
                );

                if (this.verificarTipoSimboloAtual(tiposDeSimbolos.DOIS_PONTOS)) {
                    this.avancarEDevolverAnterior(); // consome ':'
                    tipoExcecao = this.consumir(
                        tiposDeSimbolos.IDENTIFICADOR,
                        "Esperado nome do tipo de exceção após ':' em bloco 'pegue'."
                    ) as SimboloInterface;
                }

                if (temParenteses) {
                    this.consumir(
                        tiposDeSimbolos.PARENTESE_DIREITO,
                        "Esperado ')' após parâmetro do bloco 'pegue'."
                    );
                }
            }

            this.consumir(tiposDeSimbolos.CHAVE_ESQUERDA, "Esperado '{' após a declaração 'pegue'.");
            const corpo = await this.blocoEscopo();
            blocosPegue.push(new BlocoPegue(parametro, tipoExcecao, corpo as Declaracao[]));
        }

        let blocoSenao: any[] | null = null;
        if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.SENAO, tiposDeSimbolos.SENÃO)) {
            this.consumir(
                tiposDeSimbolos.CHAVE_ESQUERDA,
                "Esperado '{' após a declaração 'senão'."
            );

            blocoSenao = await this.blocoEscopo();
        }

        let blocoFinalmente: any[] | null = null;
        if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.FINALMENTE)) {
            this.consumir(
                tiposDeSimbolos.CHAVE_ESQUERDA,
                "Esperado '{' após a declaração 'finalmente'."
            );

            blocoFinalmente = await this.blocoEscopo();
        }

        return new Tente(
            simboloTente.hashArquivo,
            Number(simboloTente.linha),
            blocoTente,
            blocosPegue,
            blocoSenao as Declaracao[],
            blocoFinalmente as Declaracao[]
        );
    }

    protected async resolverDecoradores(): Promise<void> {
        while (this.verificarTipoSimboloAtual(tiposDeSimbolos.ARROBA)) {
            this.avancarEDevolverAnterior(); // Arroba
            let nomeDecorador: string = '@';
            let linha: number;
            let parametros: ParametroInterface[] = [];
            const atributos: { [key: string]: any } = {};

            const primeiraParteNomeDecorador = this.consumir(
                tiposDeSimbolos.IDENTIFICADOR,
                "Esperado nome de decorador após '@'."
            );
            linha = Number(primeiraParteNomeDecorador.linha);
            nomeDecorador += primeiraParteNomeDecorador.lexema;

            while (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.PONTO)) {
                const parteNomeDecorador = this.consumir(
                    tiposDeSimbolos.IDENTIFICADOR,
                    "Esperado nome de decorador após '.'."
                );
                nomeDecorador += '.' + parteNomeDecorador.lexema;
            }

            if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.PARENTESE_ESQUERDO)) {
                if (!this.verificarTipoSimboloAtual(tiposDeSimbolos.PARENTESE_DIREITO)) {
                    parametros = await this.logicaComumParametros();
                    // Atributos de decorador não pertencem a escopo algum.
                    this.escopoParametrosPendente = undefined;
                }

                for (const parametro of parametros) {
                    if (parametro.nome.lexema in atributos) {
                        throw this.erro(
                            parametro.nome,
                            `Atributo de decorador declarado duas ou mais vezes: ${parametro.nome.lexema}`
                        );
                    }

                    atributos[parametro.nome.lexema] = parametro.valorPadrao;
                }

                this.consumir(
                    tiposDeSimbolos.PARENTESE_DIREITO,
                    "Esperado ')' após nome de decorador."
                );
            }

            this.pilhaDecoradores.push(
                new Decorador(this.hashArquivo, linha, nomeDecorador, atributos)
            );
        }
    }

    protected async declaracaoTendoComo(): Promise<TendoComo> {
        const simboloTendo = this.simbolos[this.atual - 1];
        const expressaoInicializacao = await this.expressao();
        this.consumir(
            tiposDeSimbolos.COMO,
            "Esperado palavra reservada 'como' após expressão de inicialização de variável, em declaração 'tendo'."
        );
        const simboloNomeVariavel = this.consumir(
            tiposDeSimbolos.IDENTIFICADOR,
            "Esperado nome do identificador em declaração 'tendo'."
        );
        this.consumir(
            tiposDeSimbolos.CHAVE_ESQUERDA,
            "Esperado chave esquerda para abertura de bloco em declaração 'tendo'."
        );

        let tipoInicializacao: string = 'qualquer';
        switch (expressaoInicializacao.constructor) {
            case Chamada:
                const construtoChamada = expressaoInicializacao as Chamada;
                switch (construtoChamada.entidadeChamada.constructor) {
                    case AcessoMetodo:
                        const entidadeChamadaAcessoMetodo =
                            construtoChamada.entidadeChamada as AcessoMetodo;
                        tipoInicializacao = entidadeChamadaAcessoMetodo.tipoRetornoMetodo.replace(
                            '<T>',
                            entidadeChamadaAcessoMetodo.objeto.tipo as string
                        );
                        break;
                    case Variavel:
                        const entidadeChamadaVariavel =
                            construtoChamada.entidadeChamada as Variavel;
                        tipoInicializacao = entidadeChamadaVariavel.tipo as string;
                        break;
                    case ReferenciaFuncao:
                        const entidadeChamadaReferenciaFuncao =
                            construtoChamada.entidadeChamada as ReferenciaFuncao;
                        tipoInicializacao = entidadeChamadaReferenciaFuncao.tipo as string;
                        break;
                    case ArgumentoReferenciaFuncao:
                        tipoInicializacao = 'qualquer';
                        break;
                    default:
                        break;
                }
                break;
            case Variavel:
                tipoInicializacao = (expressaoInicializacao as Variavel).tipo as string;
                break;
            case Literal:
                tipoInicializacao = (expressaoInicializacao as Literal).tipo as string;
                break;
            case FuncaoConstruto:
                tipoInicializacao = `função<${(expressaoInicializacao as FuncaoConstruto).tipo}>`;
                break;
            case AcessoIndiceVariavel:
                tipoInicializacao = (expressaoInicializacao as AcessoIndiceVariavel).tipo;
                break;
            default:
                break;
        }

        this.pilhaEscopos.definirInformacoesVariavel(
            simboloNomeVariavel.lexema,
            new InformacaoElementoSintatico(simboloNomeVariavel.lexema, tipoInicializacao)
        );

        const blocoCorpo = await this.blocoEscopo();
        return new TendoComo(
            simboloTendo.linha,
            simboloTendo.hashArquivo,
            simboloNomeVariavel,
            expressaoInicializacao,
            new Bloco(simboloTendo.linha, simboloTendo.hashArquivo, blocoCorpo)
        );
    }

    protected async declaracaoDesestruturacaoVariavel(): Promise<Var[]> {
        const identificadores: SimboloInterface[] = [];

        do {
            identificadores.push(
                this.consumir(tiposDeSimbolos.IDENTIFICADOR, 'Esperado nome da variável.')
            );
        } while (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.VIRGULA));

        this.consumir(
            tiposDeSimbolos.CHAVE_DIREITA,
            'Esperado chave direita para concluir relação de variáveis a serem desestruturadas.'
        );

        if (
            !this.verificarSeSimboloAtualEIgualA(
                tiposDeSimbolos.IGUAL,
                tiposDeSimbolos.SETA_ESQUERDA
            )
        ) {
            throw this.erro(
                this.simbolos[this.atual],
                'Esperado igual ou seta esquerda após relação de propriedades da desestruturação.'
            );
        }

        const inicializador = await this.expressao();
        const retornos = [];
        for (let identificador of identificadores) {
            this.pilhaEscopos.definirInformacoesVariavel(
                identificador.lexema,
                new InformacaoElementoSintatico(
                    identificador.lexema,
                    this.logicaComumInferenciaTiposVariaveisEConstantes(
                        inicializador,
                        'qualquer'
                    ) ?? 'qualquer'
                )
            );
            const declaracaoVar = new Var(
                identificador,
                new AcessoMetodoOuPropriedade(this.hashArquivo, inicializador, identificador)
            );
            declaracaoVar.decoradores = Array.from(this.pilhaDecoradores);
            retornos.push(declaracaoVar);
        }

        this.pilhaDecoradores = [];
        return retornos;
    }

    /**
     * Resolve o tipo do objeto de um acesso a membro. Para `isto.propriedade`,
     * usa o tipo declarado da propriedade na classe em análise, já que o
     * construto em si não carrega essa informação.
     * @param objeto O objeto do acesso a membro.
     * @returns O tipo do objeto, se conhecido.
     */
    protected resolverTipoObjetoAcessoMembro(objeto: ConstrutoInterface): string | undefined {
        if (
            objeto instanceof AcessoMetodoOuPropriedade &&
            objeto.objeto instanceof Isto &&
            this.propriedadesClasseAtualEmAnalise
        ) {
            const propriedade = this.propriedadesClasseAtualEmAnalise.find(
                (p) => p.nome.lexema === objeto.simbolo.lexema
            );
            if (propriedade && propriedade.tipo) {
                return propriedade.tipo;
            }
        }

        return objeto.tipo;
    }

    /**
     * Busca um membro (método ou propriedade) em uma classe definida em código,
     * percorrendo também as superclasses.
     * @param nomeClasse O nome da classe.
     * @param nomeMembro O nome do membro.
     * @returns O tipo do membro, ou `undefined` se a classe ou o membro não forem encontrados.
     */
    protected buscarTipoMembroClasseDefinidaEmCodigo(
        nomeClasse: string,
        nomeMembro: string
    ): string | undefined {
        const visitadas = new Set<string>();
        let nomeAtual: string | undefined = nomeClasse;
        while (nomeAtual && !visitadas.has(nomeAtual)) {
            visitadas.add(nomeAtual);
            const classeDefinida = this.tiposDefinidosEmCodigo[nomeAtual];
            if (!(classeDefinida instanceof Classe)) {
                return undefined;
            }

            const metodo = classeDefinida.metodos?.find((m) => m.simbolo.lexema === nomeMembro);
            if (metodo) {
                return metodo.tipo || 'qualquer';
            }

            const propriedade = classeDefinida.propriedades?.find(
                (p) => p.nome.lexema === nomeMembro
            );
            if (propriedade) {
                return propriedade.tipo || 'qualquer';
            }

            const tipoImplicito = tipoMembroImplicito(classeDefinida, nomeMembro);
            if (tipoImplicito) {
                return tipoImplicito;
            }

            const superClasse = classeDefinida.superClasses?.[0];
            nomeAtual = superClasse?.simbolo?.lexema;
        }

        return undefined;
    }

    /**
     * Resolve o tipo de um iterável de `para cada` ou de lista de compreensão.
     * Por convenção, `AcessoMetodoOuPropriedade.tipo` carrega o tipo do objeto
     * acessado, e não do membro. Para objetos de classes definidas em código,
     * o tipo correto é o do membro: `qualquer` se o membro não é declarado
     * (por exemplo, propriedade existente apenas em uma subclasse).
     * @param iteravel O construto iterável.
     * @returns O tipo do iterável.
     */
    protected resolverTipoIteravel(iteravel: ConstrutoInterface): string {
        if (iteravel instanceof AcessoMetodoOuPropriedade) {
            const tipoObjeto = this.resolverTipoObjetoAcessoMembro(iteravel.objeto);
            if (tipoObjeto && this.tiposDefinidosEmCodigo[tipoObjeto] instanceof Classe) {
                return (
                    this.buscarTipoMembroClasseDefinidaEmCodigo(
                        tipoObjeto,
                        iteravel.simbolo.lexema
                    ) || 'qualquer'
                );
            }

            if (iteravel.objeto instanceof Isto) {
                return this.resolverTipoObjetoAcessoMembro(iteravel) || 'qualquer';
            }
        }

        return (iteravel as any).tipo as string;
    }

    protected logicaComumInferenciaTiposAcessoMetodoOuPropriedade(
        entidadeChamada: AcessoMetodoOuPropriedade
    ): string {
        // Algumas coisas podem acontecer aqui.
        // Uma delas é a variável/constante ser uma classe padrão.
        // Isso ocorre quando a importação é feita de uma biblioteca Node.js.
        // Nesse caso, o tipo de `entidadeChamada.objeto` começa com uma letra maiúscula.
        const tipoObjetoResolvido = this.resolverTipoObjetoAcessoMembro(entidadeChamada.objeto);
        // Vetores de classes (ex.: `Classe[]`) são vetores: a inferência segue pelas primitivas.
        if (
            tipoObjetoResolvido &&
            tipoObjetoResolvido.match(/^[A-Z]/) &&
            !tipoObjetoResolvido.endsWith('[]')
        ) {
            const tipoObjeto = tipoObjetoResolvido;

            // Classe definida em código (local ou importada de arquivo .delegua) tem precedência.
            if (this.tiposDefinidosEmCodigo[tipoObjeto] instanceof Classe) {
                return (
                    this.buscarTipoMembroClasseDefinidaEmCodigo(
                        tipoObjeto,
                        entidadeChamada.simbolo.lexema
                    ) || 'qualquer'
                );
            }

            const tipoCorrespondente = this.tiposDefinidosPorBibliotecas[tipoObjeto];
            if (!tipoCorrespondente) {
                throw new ErroAvaliadorSintatico(
                    entidadeChamada.simbolo,
                    `Tipo '${tipoObjeto}' não foi encontrado entre os tipos definidos por bibliotecas.`
                );
            }

            if (
                !(entidadeChamada.simbolo.lexema in tipoCorrespondente.metodos) &&
                !(entidadeChamada.simbolo.lexema in tipoCorrespondente.propriedades)
            ) {
                throw new ErroAvaliadorSintatico(
                    entidadeChamada.simbolo,
                    `Membro '${entidadeChamada.simbolo.lexema}' não existe no tipo '${tipoObjeto}'.`
                );
            }

            if (entidadeChamada.simbolo.lexema in tipoCorrespondente.metodos) {
                const metodoCorrespondente =
                    tipoCorrespondente.metodos[entidadeChamada.simbolo.lexema];
                return metodoCorrespondente.tipoRetorno || 'qualquer';
            }

            const propriedadeCorrespondente =
                tipoCorrespondente.propriedades[entidadeChamada.simbolo.lexema];
            return propriedadeCorrespondente.tipo;
        }

        // Chamada via 'isto': verificar métodos da classe em análise antes de checar primitivas.
        if (entidadeChamada.objeto instanceof Isto) {
            if (this.metodosClasseAtualEmAnalise) {
                const nomeMembro = entidadeChamada.simbolo.lexema;
                const metodo = this.metodosClasseAtualEmAnalise.find(
                    (m) => m.simbolo.lexema === nomeMembro
                );
                if (metodo) {
                    return metodo.tipo || 'qualquer';
                }
            }
            return 'qualquer';
        }

        // Este caso ocorre quando a variável/constante é do tipo 'qualquer',
        // e a chamada normalmente é feita para uma primitiva.
        // A inferência, portanto, ocorre pelo uso da primitiva.
        for (const primitiva in this.primitivasConhecidas) {
            if (
                this.primitivasConhecidas[primitiva].hasOwnProperty(entidadeChamada.simbolo.lexema)
            ) {
                return this.primitivasConhecidas[primitiva][entidadeChamada.simbolo.lexema].tipo;
            }
        }

        // Objeto de tipo indeterminado (`qualquer`, módulo importado etc.): o membro
        // pode existir em tempo de execução, então não há como afirmar que não existe.
        // Dicionários podem guardar funções em chaves (`d.f()`), verificadas só em execução.
        if (
            !tipoObjetoResolvido ||
            ['qualquer', 'módulo', 'modulo', 'dicionario', 'dicionário'].includes(tipoObjetoResolvido)
        ) {
            return 'qualquer';
        }

        throw new ErroAvaliadorSintatico(
            entidadeChamada.simbolo,
            `Primitiva '${entidadeChamada.simbolo.lexema}' não existe.`
        );
    }

    protected logicaComumInferenciaTiposVariaveisEConstantes(
        inicializador: ConstrutoInterface,
        tipo: string
    ): string | undefined {
        if (tipo !== 'qualquer') {
            return tipo;
        }

        switch (inicializador.constructor) {
            case AcessoIndiceVariavel:
                const acessoAtual = inicializador as AcessoIndiceVariavel;

                let entidade = acessoAtual.entidadeChamada;
                let numeroIndices = 1;

                // Percorre a cadeia de acessos aninhados para contar quantos índices existem
                // Cada índice consome um nível de vetor, então removemos um '[]' por acesso.
                while (entidade.constructor === AcessoIndiceVariavel) {
                    numeroIndices++;
                    entidade = (entidade as AcessoIndiceVariavel)
                        .entidadeChamada;
                }

                const tipoBase = entidade.tipo as string;

                if (tipoBase.endsWith('[]')) {
                    let tipoResultante = tipoBase;

                    for (let i = 0; i < numeroIndices; i++) {
                        if (tipoResultante.endsWith('[]')) {
                            tipoResultante = tipoResultante.slice(0, -2);
                        } else break;
                    }

                    return tipoResultante;
                }

                return 'qualquer';
            case Chamada:
                const entidadeChamadaChamada = (inicializador as Chamada).entidadeChamada;
                switch (entidadeChamadaChamada.constructor) {
                    case AcessoMetodo:
                        const entidadeChamadaAcessoMetodo = entidadeChamadaChamada as AcessoMetodo;
                        const tipoRetornoAcessoMetodoResolvido =
                            entidadeChamadaAcessoMetodo.tipoRetornoMetodo.replace(
                                '<T>',
                                entidadeChamadaAcessoMetodo.objeto.tipo as string
                            );
                        return tipoRetornoAcessoMetodoResolvido;
                    case AcessoMetodoOuPropriedade: {
                        const tipoMetodo = this.logicaComumInferenciaTiposAcessoMetodoOuPropriedade(
                            entidadeChamadaChamada as AcessoMetodoOuPropriedade
                        );
                        // logicaComumInferenciaTiposAcessoMetodoOuPropriedade retorna o tipo da
                        // função ('função<X>') para métodos definidos em código. Em contexto de
                        // Chamada, queremos o tipo de retorno X, não o tipo da função em si.
                        const correspondencia = tipoMetodo.match(/^função<(.+)>$/);
                        return correspondencia ? correspondencia[1] : tipoMetodo;
                    }

                    case AcessoPropriedade:
                        const entidadeChamadaAcessoPropriedade =
                            entidadeChamadaChamada as AcessoPropriedade;
                        return entidadeChamadaAcessoPropriedade.tipoRetornoPropriedade;
                    case ArgumentoReferenciaFuncao:
                        const entidadeChamadaArgumentoReferencia =
                            entidadeChamadaChamada as ArgumentoReferenciaFuncao;
                        const referenciaFuncaoArgumentada = this.pilhaEscopos.obterReferenciaFuncao(
                            entidadeChamadaArgumentoReferencia.simboloFuncao.lexema
                        );
                        if (referenciaFuncaoArgumentada) {
                            return referenciaFuncaoArgumentada.tipo;
                        }
                        return 'qualquer';
                    case ReferenciaFuncao:
                        const entidadeChamadaReferenciaFuncao =
                            entidadeChamadaChamada as ReferenciaFuncao;
                        return entidadeChamadaReferenciaFuncao.tipo;
                    case Variavel:
                        const entidadeChamadaVariavel = entidadeChamadaChamada as Variavel;
                        // Funções declaradas são registradas com tipo 'função<X>'.
                        // O resultado da chamada tem o tipo de retorno X.
                        const correspondenciaFuncao = (entidadeChamadaVariavel.tipo || '').match(
                            /^função<(.+)>$/
                        );
                        return correspondenciaFuncao
                            ? correspondenciaFuncao[1]
                            : entidadeChamadaVariavel.tipo;
                }

                break;
            case FuncaoConstruto:
                const funcaoConstruto = inicializador as FuncaoConstruto;
                return `função<${funcaoConstruto.tipo}>`;
            case Leia:
                return 'texto';
            case Dupla:
            case Trio:
            case Quarteto:
            case Quinteto:
            case Sexteto:
            case Septeto:
            case Octeto:
            case Noneto:
            case Deceto:
                return tipoDeDadosDelegua.TUPLA;

            default:
                // Variável inicializada com `nulo` sem anotação de tipo é tratada como `qualquer`,
                // permitindo reatribuições e operações subsequentes como acesso por índice (issue #1558).
                if (inicializador.tipo === tipoDeDadosDelegua.NULO) {
                    return 'qualquer';
                }

                // Construtos mapeados fora do núcleo, como `ImportarBiblioteca` e
                // `ModuloDeclaracoes` em `delegua-node`, informam o próprio tipo
                // (`'módulo'`): nomes de classes não sobrevivem a empacotadores.
                return inicializador.tipo as string;
        }
    }

    protected resolverValorConstruto(construto: ConstrutoInterface): string {
        if (construto instanceof Literal) {
            return String(construto.valor);
        }

        throw this.erro(
            { hashArquivo: construto.hashArquivo, linha: construto.linha } as SimboloInterface,
            `Construto do tipo ${construto.constructor} não possui um mapeamento de valor.`
        );
    }

    protected resolverInformacaoElementoSintaticoDeDicionario(
        construto: ConstrutoInterface
    ): ElementoMontaoTipos {
        let retorno: ElementoMontaoTipos;
        if (construto instanceof Dicionario) {
            retorno = new ElementoMontaoTipos('dicionário');
            const subElementos = {} as { [key: string]: ElementoMontaoTipos };
            for (var i = 0; i < construto.valores.length; i++) {
                const chaveCorrespondente = this.resolverValorConstruto(construto.chaves[i]);
                const valorCorrespondente = construto.valores[i];
                subElementos[chaveCorrespondente] =
                    this.resolverInformacaoElementoSintaticoDeDicionario(valorCorrespondente);
            }

            retorno.subElementos = subElementos;
        } else {
            retorno = new ElementoMontaoTipos(construto.tipo as string);
        }

        const endereco = this.montaoTipos.adicionarReferencia(retorno);
        retorno.endereco = endereco;
        return retorno;
    }

    /**
     * Caso símbolo atual seja `var`, devolve uma declaração de variável.
     * @returns Um Construto do tipo Var.
     */
    protected async declaracaoDeVariaveis(): Promise<Var[]> {
        const simboloVariavel = this.simboloAnterior();

        if (
            this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.CHAVE_ESQUERDA)
        ) {
            return await this.declaracaoDesestruturacaoVariavel();
        }

        const identificadores: SimboloInterface[] = [];

        do {
            identificadores.push(
                this.consumir(
                    tiposDeSimbolos.IDENTIFICADOR,
                    'Esperado nome da variável.'
                )
            );
        } while (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.VIRGULA));

        let tipo: string = 'qualquer';
        let tipoExplicito: boolean = false;

        if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.DOIS_PONTOS)) {
            tipo = this.verificarDefinicaoTipoAtual();
            tipoExplicito = true;
            this.avancarEDevolverAnterior();
        }

        const retorno: Var[] = [];
        const decoradores = Array.from(this.pilhaDecoradores);
        const temAtribuicao = this.verificarSeSimboloAtualEIgualA(
            tiposDeSimbolos.IGUAL,
            tiposDeSimbolos.SETA_ESQUERDA
        )

        if (!temAtribuicao) {
            for (const identificador of identificadores) {
                this.pilhaEscopos.definirInformacoesVariavel(
                    identificador.lexema,
                    new InformacaoElementoSintatico(identificador.lexema, tipo)
                );
                retorno.push(
                    new Var(
                        identificador,
                        undefined,
                        tipo,
                        tipoExplicito,
                        decoradores
                    )
                );
            }
        } else {
            const inicializadores = [];

            do {
                this.predeclararVariavelDeFuncaoAnonima(identificadores[inicializadores.length]);
                inicializadores.push(await this.expressao());
            } while (
                this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.VIRGULA)
            );

            if (identificadores.length !== inicializadores.length) {
                throw this.erro(
                    simboloVariavel,
                    'Quantidade de identificadores à esquerda do igual é diferente da quantidade de valores à direita.'
                );
            }

            for (let [indice, identificador] of identificadores.entries()) {
                if (tipoExplicito) {
                    this.verificarAtribuicaoAnulavel(identificador, tipo, inicializadores[indice]);
                }

                const tipoInferido = this.logicaComumInferenciaTiposVariaveisEConstantes(
                    inicializadores[indice],
                    tipo
                ) ?? tipo;

                if (tipoExplicito && tipo === 'real') {
                    inicializadores[indice] = this.garantirTipoReal(inicializadores[indice]);
                }

                const inicializador = inicializadores[indice];

                // Com um dicionário literal, as chaves conhecidas são registradas.
                // Com outro valor (como `nulo`), vale o tipo declarado.
                const informacaoSintatica =
                    ehTipoDicionario(tipo) && inicializador instanceof Dicionario
                        ? this.resolverInformacaoElementoSintaticoDeDicionario(inicializador)
                        : new InformacaoElementoSintatico(identificador.lexema, tipoInferido);

                this.pilhaEscopos.definirInformacoesVariavel(
                    identificador.lexema,
                    informacaoSintatica
                );

                retorno.push(
                    new Var(
                        identificador,
                        inicializador,
                        tipoInferido,
                        tipoExplicito,
                        decoradores,
                        tipo
                    )
                );
            }
        }

        this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.PONTO_E_VIRGULA);
        this.pilhaDecoradores = [];

        return retorno;
    }

    /**
     * Quando o valor de uma variável ou constante é uma função anônima, o nome
     * é registrado antes da análise do corpo da função, para que ela possa
     * chamar a si mesma, como em `var fat = funcao(n) { ... fat(n - 1) }` (issue #1508).
     * @param {SimboloInterface | undefined} identificador O identificador que receberá o valor.
     */
    protected predeclararVariavelDeFuncaoAnonima(identificador: SimboloInterface | undefined): void {
        if (
            identificador === undefined ||
            (!this.verificarTipoSimboloAtual(tiposDeSimbolos.FUNCAO) &&
                !this.verificarTipoSimboloAtual(tiposDeSimbolos.FUNÇÃO))
        ) {
            return;
        }

        this.pilhaEscopos.definirInformacoesVariavel(
            identificador.lexema,
            new InformacaoElementoSintatico(identificador.lexema, 'qualquer')
        );
    }

    protected async declaracaoDesestruturacaoConstante(): Promise<Const[]> {
        const identificadores: SimboloInterface[] = [];

        do {
            identificadores.push(
                this.consumir(tiposDeSimbolos.IDENTIFICADOR, 'Esperado nome da variável.')
            );
        } while (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.VIRGULA));

        this.consumir(
            tiposDeSimbolos.CHAVE_DIREITA,
            'Esperado chave direita para concluir relação de variáveis a serem desestruturadas.'
        );

        if (
            !this.verificarSeSimboloAtualEIgualA(
                tiposDeSimbolos.IGUAL,
                tiposDeSimbolos.SETA_ESQUERDA
            )
        ) {
            throw this.erro(
                this.simbolos[this.atual],
                'Esperado igual ou seta esquerda após relação de propriedades da desestruturação.'
            );
        }

        const inicializador = await this.expressao();
        const retornos: Const[] = [];
        for (let identificador of identificadores) {
            this.pilhaEscopos.definirInformacoesVariavel(
                identificador.lexema,
                new InformacaoElementoSintatico(identificador.lexema, 'qualquer')
            );
            const declaracaoConst = new Const(
                identificador,
                new AcessoMetodoOuPropriedade(this.hashArquivo, inicializador, identificador)
            );

            declaracaoConst.decoradores = Array.from(this.pilhaDecoradores);
            retornos.push(declaracaoConst);
        }

        return retornos;
    }

    /**
     * Caso símbolo atual seja `const, constante ou fixo`, devolve uma declaração de const.
     * @returns Um Construto do tipo Const.
     */
    async declaracaoDeConstantes(): Promise<Const[]> {
        const simboloConstante = this.simboloAnterior();
        const identificadores: SimboloInterface[] = [];
        let tipo: string = 'qualquer';

        if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.CHAVE_ESQUERDA)) {
            return await this.declaracaoDesestruturacaoConstante();
        }

        do {
            identificadores.push(
                this.consumir(tiposDeSimbolos.IDENTIFICADOR, 'Esperado nome da constante.')
            );
        } while (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.VIRGULA));

        let tipoExplicito: boolean = false;
        if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.DOIS_PONTOS)) {
            tipo = this.verificarDefinicaoTipoAtual();
            tipoExplicito = true;
            this.avancarEDevolverAnterior();
        }

        if (
            !this.verificarSeSimboloAtualEIgualA(
                tiposDeSimbolos.IGUAL,
                tiposDeSimbolos.SETA_ESQUERDA
            )
        ) {
            throw this.erro(
                this.simbolos[this.atual],
                "Esperado '=' ou '<-' após identificador em instrução 'constante'."
            );
        }

        const inicializadores = [];
        do {
            this.predeclararVariavelDeFuncaoAnonima(identificadores[inicializadores.length]);
            inicializadores.push(await this.expressao());
        } while (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.VIRGULA));

        if (identificadores.length !== inicializadores.length) {
            throw this.erro(
                simboloConstante,
                'Quantidade de identificadores à esquerda do igual é diferente da quantidade de valores à direita.'
            );
        }

        let retorno: Const[] = [];
        const tipoDeclarado = tipo;
        for (let [indice, identificador] of identificadores.entries()) {
            if (tipoExplicito) {
                this.verificarAtribuicaoAnulavel(
                    identificador,
                    tipoDeclarado,
                    inicializadores[indice]
                );
            }

            // Se tipo não foi declarado, infere, para cada constante, a partir
            // do seu próprio valor (issue #1508).
            tipo =
                this.logicaComumInferenciaTiposVariaveisEConstantes(
                    inicializadores[indice],
                    tipoDeclarado
                ) ?? tipoDeclarado;

            if (tipoExplicito && tipo === 'real') {
                inicializadores[indice] = this.garantirTipoReal(inicializadores[indice]);
            }

            const inicializadorConstante = inicializadores[indice];
            if (ehTipoDicionario(tipo) && inicializadorConstante instanceof Dicionario) {
                this.pilhaEscopos.definirInformacoesVariavel(
                    identificador.lexema,
                    this.resolverInformacaoElementoSintaticoDeDicionario(inicializadorConstante)
                );
            } else {
                this.pilhaEscopos.definirInformacoesVariavel(
                    identificador.lexema,
                    new InformacaoElementoSintatico(identificador.lexema, tipo)
                );
            }

            retorno.push(
                new Const(
                    identificador,
                    inicializadores[indice],
                    tipo,
                    tipoExplicito,
                    Array.from(this.pilhaDecoradores)
                )
            );
        }

        this.pilhaDecoradores = [];
        this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.PONTO_E_VIRGULA);

        return retorno;
    }

    protected async funcao(tipo: string): Promise<FuncaoDeclaracao> {
        let simbolo: SimboloInterface;
        switch (this.simbolos[this.atual].tipo) {
            case tiposDeSimbolos.CONSTRUTOR:
                simbolo = this.avancarEDevolverAnterior();
                break;
            default:
                simbolo = this.consumir(tiposDeSimbolos.IDENTIFICADOR, `Esperado nome de ${tipo}.`);
                break;
        }

        const decoradores = Array.from(this.pilhaDecoradores);
        this.pilhaDecoradores = [];

        // Se houver chamadas recursivas à função, precisamos definir um tipo
        // para ela. Vai ser atualizado após avaliação do corpo da função.
        this.pilhaEscopos.definirInformacoesVariavel(
            simbolo.lexema,
            new InformacaoElementoSintatico(simbolo.lexema, 'qualquer')
        );

        const corpoDaFuncao = await this.corpoDaFuncao(tipo);
        const tipoDaFuncao = `função<${corpoDaFuncao.tipo}>`;
        this.pilhaEscopos.definirInformacoesVariavel(
            simbolo.lexema,
            new InformacaoElementoSintatico(simbolo.lexema, tipoDaFuncao)
        );
        const funcaoDeclaracao = new FuncaoDeclaracao(
            simbolo,
            corpoDaFuncao,
            tipoDaFuncao,
            decoradores
        );
        this.pilhaEscopos.registrarReferenciaFuncao(simbolo.lexema, funcaoDeclaracao);
        return funcaoDeclaracao;
    }

    protected async logicaComumParametros(): Promise<ParametroInterface[]> {
        const parametros: ParametroInterface[] = [];

        // Os parâmetros são registrados em um escopo próprio, que fica pendente
        // até o corpo da função ser analisado. Assim, valores padrão podem usar
        // parâmetros anteriores, e os tipos não vazam para o escopo externo.
        const escopoParametros = new InformacaoEscopo();
        this.pilhaEscopos.empilhar(escopoParametros);
        try {
            await this.analisarListaParametros(parametros);
        } finally {
            this.pilhaEscopos.removerUltimo();
        }

        this.escopoParametrosPendente = escopoParametros;
        return parametros;
    }

    /**
     * Analisa uma lista de parâmetros, registrando-os no escopo do topo da pilha.
     * @param {ParametroInterface[]} parametros A lista que recebe os parâmetros analisados.
     */
    private async analisarListaParametros(parametros: ParametroInterface[]): Promise<void> {
        do {
            const parametro: Partial<ParametroInterface> = {};

            if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.CONSTANTE)) {
                const modificador = this.simbolos[this.atual - 1];
                if (modificador.lexema === 'fixo') {
                    parametro.fixo = true;
                } else {
                    parametro.imutavel = true;
                }
            }

            if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.RETICENCIAS)) {
                parametro.abrangencia = 'multiplo';
            } else {
                parametro.abrangencia = 'padrao';
            }

            parametro.nome = this.consumir(
                tiposDeSimbolos.IDENTIFICADOR,
                'Esperado nome do parâmetro.'
            );

            // O valor padrão pode ser qualquer expressão, exceto atribuição (issue #1530).
            if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.IGUAL)) {
                try {
                    const valorPadrao = await this.seTernario();
                    parametro.valorPadrao = valorPadrao;
                } catch (erro) {
                    throw this.erro(
                        this.simbolos[this.atual],
                        `Valor padrão do parâmetro '${parametro.nome.lexema}' é inválido.`
                    );
                }
            }

            if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.DOIS_PONTOS)) {
                let tipoDadoParametro = this.verificarDefinicaoTipoAtual();
                parametro.tipoDado = tipoDadoParametro;
                this.avancarEDevolverAnterior();
            }

            if (
                parametro.valorPadrao === undefined &&
                this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.IGUAL)
            ) {
                const valorPadrao = await this.seTernario();
                parametro.valorPadrao = valorPadrao;
            }

            if (parametro.tipoDado === 'real') {
                parametro.valorPadrao = this.garantirTipoReal(parametro.valorPadrao);
            }

            this.pilhaEscopos.definirInformacoesVariavel(
                parametro.nome.lexema,
                new InformacaoElementoSintatico(
                    parametro.nome.lexema,
                    parametro.tipoDado || 'qualquer'
                )
            );

            parametros.push(parametro as ParametroInterface);
            if (parametro.abrangencia === 'multiplo') break;
        } while (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.VIRGULA));
    }

    override async corpoDaFuncao(tipo: string): Promise<FuncaoConstruto> {
        // O parêntese esquerdo é considerado o símbolo inicial para
        // fins de localização.
        const parenteseEsquerdo = this.consumir(
            tiposDeSimbolos.PARENTESE_ESQUERDO,
            `Esperado '(' após o nome ${tipo}.`
        );

        let parametros: ParametroInterface[] = [];
        if (!this.verificarTipoSimboloAtual(tiposDeSimbolos.PARENTESE_DIREITO)) {
            parametros = await this.logicaComumParametros();
        }

        this.consumir(tiposDeSimbolos.PARENTESE_DIREITO, "Esperado ')' após parâmetros.");

        let tipoRetorno: string = 'qualquer';
        let definicaoExplicitaDeTipo: boolean = false;
        if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.DOIS_PONTOS)) {
            tipoRetorno = this.verificarDefinicaoTipoAtual();
            this.avancarEDevolverAnterior();
            definicaoExplicitaDeTipo = true;
        }

        this.consumir(tiposDeSimbolos.CHAVE_ESQUERDA, `Esperado '{' antes do escopo do ${tipo}.`);

        const corpo = await this.blocoComTipoRetorno(tipoRetorno);
        let expressoesRetorna: Retorna[] = [];
        for (const declaracao of corpo) {
            expressoesRetorna = expressoesRetorna.concat(buscarRetornos(declaracao));
        }

        if (tipoRetorno === 'real') {
            for (const retorno of expressoesRetorna) {
                retorno.valor = this.garantirTipoReal(retorno.valor);
            }
        }

        if (tipoRetorno === 'vazio' && expressoesRetorna.length > 0) {
            // Filtra retornos que têm tipo conhecido e diferente de 'vazio'.
            // 'qualquer' é excluído pois o tipo não pode ser determinado em tempo de análise sintática.
            const retornosNaoVazios = expressoesRetorna.filter(
                (e) => e.tipo !== 'vazio' && e.tipo !== 'qualquer'
            );
            if (retornosNaoVazios.length > 0) {
                throw this.erro(
                    retornosNaoVazios[0].simboloChave,
                    `Função declara explicitamente 'vazio', mas usa expressão 'retorna' com tipo de retorno diferente de vazio.`
                );
            }
        }

        const tiposRetornos = unificarGrafiasNumero(
            new Set(expressoesRetorna.filter((e) => e.tipo !== 'qualquer').map((e) => e.tipo))
        );
        const tiposParaVerificacao = new Set(tiposRetornos);
        if (ehTipoAnulavel(tipoRetorno)) {
            tiposParaVerificacao.delete(tipoDeDadosDelegua.NULO);
        }
        if (
            unificarTiposNumericosDeRetorno(
                tiposParaVerificacao,
                removerAnulabilidade(tipoRetorno)
            ).size > 1 &&
            tipoRetorno !== 'qualquer'
        ) {
            let tiposEncontrados = Array.from(tiposRetornos).reduce(
                (acumulador, valor) => (acumulador += valor + ', '),
                ''
            );
            tiposEncontrados = tiposEncontrados.slice(0, -2);
            throw this.erro(
                parenteseEsquerdo,
                `Função retorna valores com mais de um tipo. Tipo esperado: ${tipoRetorno}. Tipos encontrados: ${tiposEncontrados}.`
            );
        }

        tiposRetornos.delete('qualquer');

        // Se o tipo de retorno é 'qualquer' implícito (não anotado), este avaliador sintático
        // pode restringir o tipo baseado nos retornos encontrados. Se o tipo foi explicitamente
        // anotado como 'qualquer', respeitamos a anotação.
        if (tipoRetorno === 'qualquer' && !definicaoExplicitaDeTipo) {
            tipoRetorno = inferirTipoRetorno(tiposRetornos, corpo);
        }

        return new FuncaoConstruto(
            this.hashArquivo,
            Number(parenteseEsquerdo.linha),
            parametros,
            corpo,
            tipoRetorno,
            definicaoExplicitaDeTipo
        );
    }

    /**
     * Analisa uma declaração de interface.
     * Interfaces definem contratos de métodos e propriedades que as classes devem implementar.
     * A verificação é feita em tempo de análise (parse-time).
     */
    async declaracaoDeInterface(): Promise<InterfaceDeclaracao> {
        const simbolo = this.consumir(tiposDeSimbolos.IDENTIFICADOR, 'Esperado nome da interface.');
        this.consumir(tiposDeSimbolos.CHAVE_ESQUERDA, "Esperado '{' antes do corpo da interface.");

        const metodos: AssinaturaMetodo[] = [];
        const propriedades: PropriedadeClasse[] = [];

        while (
            !this.verificarTipoSimboloAtual(tiposDeSimbolos.CHAVE_DIREITA) &&
            !this.estaNoFinal()
        ) {
            this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.PONTO_E_VIRGULA);
            if (this.verificarTipoSimboloAtual(tiposDeSimbolos.CHAVE_DIREITA)) break;

            const nomeMembro = this.consumir(
                tiposDeSimbolos.IDENTIFICADOR,
                'Esperado nome de método ou propriedade na interface.'
            );

            if (this.verificarTipoSimboloAtual(tiposDeSimbolos.PARENTESE_ESQUERDO)) {
                // Assinatura de método: nome(params): tipoRetorno
                this.consumir(
                    tiposDeSimbolos.PARENTESE_ESQUERDO,
                    "Esperado '(' após nome do método."
                );
                let params: any[] = [];
                if (!this.verificarTipoSimboloAtual(tiposDeSimbolos.PARENTESE_DIREITO)) {
                    params = await this.logicaComumParametros();
                    // Assinatura sem corpo: os parâmetros não pertencem a escopo algum.
                    this.escopoParametrosPendente = undefined;
                }
                this.consumir(tiposDeSimbolos.PARENTESE_DIREITO, "Esperado ')' após parâmetros.");
                let tipoRetorno = 'qualquer';
                if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.DOIS_PONTOS)) {
                    tipoRetorno = this.verificarDefinicaoTipoAtual();
                    this.avancarEDevolverAnterior();
                }
                this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.PONTO_E_VIRGULA);
                metodos.push(new AssinaturaMetodo(nomeMembro, params, tipoRetorno));
            } else {
                // Assinatura de propriedade: nome: tipo
                this.consumir(
                    tiposDeSimbolos.DOIS_PONTOS,
                    "Esperado ':' após nome de propriedade na interface."
                );
                const tipo = this.verificarDefinicaoTipoAtual();
                this.avancarEDevolverAnterior();
                this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.PONTO_E_VIRGULA);
                propriedades.push(new PropriedadeClasse(nomeMembro, tipo));
            }
        }

        this.consumir(tiposDeSimbolos.CHAVE_DIREITA, "Esperado '}' após o corpo da interface.");
        const declaracao = new InterfaceDeclaracao(simbolo, metodos, propriedades);
        this.interfacesDeclaradas[simbolo.lexema] = declaracao;
        return declaracao;
    }

    protected async analisarMembroOperador(
        ehEstatico: boolean,
        modificadorAcesso: 'privado' | 'protegido' | 'publico',
        metodos: FuncaoDeclaracao[],
        docAtual: ComentarioComoConstruto | undefined
    ): Promise<void> {
        const simboloOperadorKeyword = this.avancarEDevolverAnterior();
        const simboloDoOperador = this.avancarEDevolverAnterior();
        const nomeMetodoOp = 'operador' + simboloDoOperador.lexema;
        const simboloNomeMetodo = {
            tipo: tiposDeSimbolos.IDENTIFICADOR,
            lexema: nomeMetodoOp,
            literal: null,
            linha: simboloOperadorKeyword.linha,
            hashArquivo: this.hashArquivo,
        } as SimboloInterface;
        this.consumir(tiposDeSimbolos.PARENTESE_ESQUERDO, "Esperado '(' após operador sobrecarregado.");
        let paramsOp: ParametroInterface[] = [];
        if (!this.verificarTipoSimboloAtual(tiposDeSimbolos.PARENTESE_DIREITO)) {
            paramsOp = await this.logicaComumParametros();
        }
        this.consumir(tiposDeSimbolos.PARENTESE_DIREITO, "Esperado ')' após parâmetros do operador.");
        this.consumir(tiposDeSimbolos.CHAVE_ESQUERDA, "Esperado '{' antes do corpo do operador.");
        const indiceAberturaCorpoOp = this.atual - 1;
        const quantidadeErrosAntesCorpoOp = this.erros.length;
        let corpoOp: Declaracao[] = [];
        try {
            corpoOp = await this.blocoEscopo();
        } catch (erro: any) {
            this.erros.push(erro);
        }
        if (this.erros.length > quantidadeErrosAntesCorpoOp) {
            this.atual = this.encontrarIndiceAposFechamentoDeBloco(indiceAberturaCorpoOp);
            corpoOp = [];
            this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.PONTO_E_VIRGULA);
        }
        const corpoFuncaoOp = new FuncaoConstruto(this.hashArquivo, simboloNomeMetodo.linha, paramsOp, corpoOp);
        const metodoOp = new FuncaoDeclaracao(simboloNomeMetodo, corpoFuncaoOp);
        metodoOp.estatico = ehEstatico;
        metodoOp.acesso = modificadorAcesso;
        metodoOp.documentacao = docAtual;
        metodos.push(metodoOp);
        this.pilhaDecoradores = [];
    }

    protected async analisarMembroMetodo(
        ehEstatico: boolean,
        modificadorAcesso: 'privado' | 'protegido' | 'publico',
        ehAbstratoPadrao: boolean,
        ehAbstrata: boolean,
        ehEstrangeira: boolean,
        metodos: FuncaoDeclaracao[],
        docAtual: ComentarioComoConstruto | undefined
    ): Promise<void> {
        const nomeMetodo = this.avancarEDevolverAnterior();
        // Pré-registrar para suportar chamadas recursivas (igual a funcao()).
        this.pilhaEscopos.definirInformacoesVariavel(
            nomeMetodo.lexema,
            new InformacaoElementoSintatico(nomeMetodo.lexema, 'qualquer')
        );
        this.consumir(tiposDeSimbolos.PARENTESE_ESQUERDO, "Esperado '(' após nome do método.");
        let params: ParametroInterface[] = [];
        if (!this.verificarTipoSimboloAtual(tiposDeSimbolos.PARENTESE_DIREITO)) {
            params = await this.logicaComumParametros();
        }
        this.consumir(tiposDeSimbolos.PARENTESE_DIREITO, "Esperado ')' após parâmetros do método.");

        let tipoRetorno = 'qualquer';
        let definicaoExplicitaDeTipo = false;
        if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.DOIS_PONTOS)) {
            tipoRetorno = this.verificarDefinicaoTipoAtual();
            this.avancarEDevolverAnterior();
            definicaoExplicitaDeTipo = true;
        }

        if (ehEstrangeira && this.verificarTipoSimboloAtual(tiposDeSimbolos.CHAVE_ESQUERDA)) {
            throw this.erro(this.simbolos[this.atual], 'Métodos de classe estrangeira não podem ter corpo.');
        }

        // Método é abstrato quando: (a) está dentro de um bloco `abstrato {}`,
        // ou (b) a classe é abstrata/estrangeira e o próximo token não é `{`.
        const ehAbstrato =
            ehAbstratoPadrao ||
            ehEstrangeira ||
            (ehAbstrata && !this.verificarTipoSimboloAtual(tiposDeSimbolos.CHAVE_ESQUERDA));

        if (ehAbstrato) {
            // Método sem corpo: os parâmetros não pertencem a escopo algum.
            this.escopoParametrosPendente = undefined;
            this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.PONTO_E_VIRGULA);
            const corpoVazio = new FuncaoConstruto(
                this.hashArquivo,
                nomeMetodo.linha,
                params,
                [],
                tipoRetorno,
                definicaoExplicitaDeTipo
            );
            const metodoAbstrato = new FuncaoDeclaracao(nomeMetodo, corpoVazio, tipoRetorno);
            metodoAbstrato.estatico = ehEstatico;
            metodoAbstrato.abstrato = true;
            metodoAbstrato.acesso = modificadorAcesso;
            metodoAbstrato.decoradores = Array.from(this.pilhaDecoradores);
            metodoAbstrato.documentacao = docAtual;
            metodos.push(metodoAbstrato);
        } else {
            // Método concreto: com corpo. Inferência de tipo de retorno igual a corpoDaFuncao().
            this.consumir(tiposDeSimbolos.CHAVE_ESQUERDA, "Esperado '{' antes do corpo do método.");
            const indiceAberturaCorpo = this.atual - 1;
            const quantidadeErrosAntesCorpo = this.erros.length;
            let corpo: Declaracao[] = [];
            try {
                corpo = await this.blocoComTipoRetorno(tipoRetorno);
            } catch (erro: any) {
                this.erros.push(erro);
            }
            if (this.erros.length > quantidadeErrosAntesCorpo) {
                this.atual = this.encontrarIndiceAposFechamentoDeBloco(indiceAberturaCorpo);
                corpo = [];
                this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.PONTO_E_VIRGULA);
            }

            let expressoesRetorna: any[] = [];
            for (const declaracao of corpo) {
                expressoesRetorna = expressoesRetorna.concat(buscarRetornos(declaracao));
            }
            const tiposRetornos = unificarGrafiasNumero(
                new Set(expressoesRetorna.filter((e) => e.tipo !== 'qualquer').map((e) => e.tipo))
            );
            tiposRetornos.delete('qualquer');
            if (tipoRetorno === 'qualquer' && !definicaoExplicitaDeTipo) {
                tipoRetorno = inferirTipoRetorno(tiposRetornos, corpo);
            }

            if (tipoRetorno === 'real') {
                for (const retorno of expressoesRetorna) {
                    retorno.valor = this.garantirTipoReal(retorno.valor);
                }
            }

            const corpoFuncao = new FuncaoConstruto(
                this.hashArquivo,
                nomeMetodo.linha,
                params,
                corpo,
                tipoRetorno,
                definicaoExplicitaDeTipo
            );
            const tipoDaFuncao = `função<${tipoRetorno}>`;
            const metodo = new FuncaoDeclaracao(nomeMetodo, corpoFuncao, tipoDaFuncao);
            metodo.estatico = ehEstatico;
            metodo.acesso = modificadorAcesso;
            metodo.decoradores = Array.from(this.pilhaDecoradores);
            metodo.documentacao = docAtual;
            metodos.push(metodo);

            this.pilhaEscopos.definirInformacoesVariavel(
                nomeMetodo.lexema,
                new InformacaoElementoSintatico(nomeMetodo.lexema, tipoDaFuncao)
            );
            this.pilhaEscopos.registrarReferenciaFuncao(nomeMetodo.lexema, metodo);
        }
        this.pilhaDecoradores = [];
    }

    protected async analisarMembroPropriedade(
        ehEstatico: boolean,
        modificadorAcesso: 'privado' | 'protegido' | 'publico',
        metodos: FuncaoDeclaracao[],
        propriedades: PropriedadeClasse[],
        docAtual: ComentarioComoConstruto | undefined
    ): Promise<void> {
        const nomePropriedade = this.consumir(
            tiposDeSimbolos.IDENTIFICADOR,
            'Esperado identificador para nome de propriedade.'
        );
        this.consumir(tiposDeSimbolos.DOIS_PONTOS, 'Esperado dois-pontos após nome de propriedade.');
        // Mesma análise de anotações de tipo de variáveis e parâmetros, inclusive
        // `inteiro[][]` e `dicionario<texto, inteiro>` (issue #1507).
        const nomeTipoPropriedade = this.analisarAnotacaoTipo();

        const prop = new PropriedadeClasse(
            nomePropriedade,
            nomeTipoPropriedade,
            Array.from(this.pilhaDecoradores),
            modificadorAcesso,
            ehEstatico
        );
        prop.documentacao = docAtual;

        // Auto-propriedade: `nome: tipo { obter; definir; }`
        // Ou corpo personalizado: `nome: tipo { obter() { ... } definir(valor) { ... } }`
        if (this.verificarTipoSimboloAtual(tiposDeSimbolos.CHAVE_ESQUERDA)) {
            this.avancarEDevolverAnterior();
            let temCorpoPersonalizado = false;
            while (!this.verificarTipoSimboloAtual(tiposDeSimbolos.CHAVE_DIREITA) && !this.estaNoFinal()) {
                const lexema = String(this.simbolos[this.atual].lexema || '').toLowerCase();
                if (lexema === 'obter' || lexema === 'definir') {
                    const ehObter = lexema === 'obter';
                    this.avancarEDevolverAnterior();

                    if (this.verificarTipoSimboloAtual(tiposDeSimbolos.PARENTESE_ESQUERDO)) {
                        // Corpo personalizado: obter() { ... } / definir(valor) { ... }
                        temCorpoPersonalizado = true;
                        this.consumir(tiposDeSimbolos.PARENTESE_ESQUERDO, "Esperado '(' após acessor.");
                        let paramsAcessor: ParametroInterface[] = [];
                        if (!this.verificarTipoSimboloAtual(tiposDeSimbolos.PARENTESE_DIREITO)) {
                            paramsAcessor = await this.logicaComumParametros();
                        }
                        this.consumir(tiposDeSimbolos.PARENTESE_DIREITO, "Esperado ')' após parâmetros do acessor.");
                        this.consumir(tiposDeSimbolos.CHAVE_ESQUERDA, "Esperado '{' antes do corpo do acessor.");
                        const indiceAberturaCorpoAcessor = this.atual - 1;
                        const quantidadeErrosAntesCorpoAcessor = this.erros.length;
                        let corpoAcessor: Declaracao[] = [];
                        try {
                            corpoAcessor = await this.blocoEscopo();
                        } catch (erro: any) {
                            this.erros.push(erro);
                        }
                        if (this.erros.length > quantidadeErrosAntesCorpoAcessor) {
                            this.atual = this.encontrarIndiceAposFechamentoDeBloco(indiceAberturaCorpoAcessor);
                            corpoAcessor = [];
                            this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.PONTO_E_VIRGULA);
                        }

                        let expressoesRetornaAcessor: any[] = [];
                        for (const declaracao of corpoAcessor) {
                            expressoesRetornaAcessor = expressoesRetornaAcessor.concat(buscarRetornos(declaracao));
                        }
                        const tiposRetornosAcessor = unificarGrafiasNumero(
                            new Set(expressoesRetornaAcessor.filter((e) => e.tipo !== 'qualquer').map((e) => e.tipo))
                        );
                        tiposRetornosAcessor.delete('qualquer');
                        const tipoAcessor = inferirTipoRetorno(tiposRetornosAcessor, corpoAcessor);

                        const corpoFuncaoAcessor = new FuncaoConstruto(
                            this.hashArquivo,
                            nomePropriedade.linha,
                            paramsAcessor,
                            corpoAcessor,
                            tipoAcessor
                        );
                        const tipoDaFuncaoAcessor = `função<${tipoAcessor}>`;
                        const metodoAcessor = new FuncaoDeclaracao(nomePropriedade, corpoFuncaoAcessor, tipoDaFuncaoAcessor);
                        metodoAcessor.estatico = ehEstatico;
                        metodoAcessor.acesso = modificadorAcesso;
                        metodoAcessor.eObtenedor = ehObter;
                        metodoAcessor.eDefinidor = !ehObter;
                        metodos.push(metodoAcessor);
                    } else {
                        // Forma trivial: obter; / definir;
                        if (ehObter) {
                            prop.autoObter = true;
                        } else {
                            prop.autoDefinir = true;
                        }
                        this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.PONTO_E_VIRGULA);
                    }
                } else {
                    break;
                }
            }
            this.consumir(tiposDeSimbolos.CHAVE_DIREITA, "Esperado '}' após acessores da propriedade.");
            // Corpo personalizado: obtenedor/definidor são métodos — não há campos base a declarar.
            // Para auto-propriedades, o campo base iniciado por '_' é criado em tempo de execução com base
            // nos indicadores autoObter/autoDefinir. O avaliador sintático usa o nome original ('nome').
            if (!temCorpoPersonalizado) {
                propriedades.push(prop);
            }
        } else {
            this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.PONTO_E_VIRGULA);
            propriedades.push(prop);
        }

        this.pilhaDecoradores = [];
    }

    protected async compreenderMembros(
        acessoPadrao: 'privado' | 'protegido' | 'publico',
        ehEstaticoPadrao: boolean,
        ehAbstratoPadrao: boolean,
        ehAbstrata: boolean,
        ehEstrangeira: boolean,
        metodos: FuncaoDeclaracao[],
        propriedades: PropriedadeClasse[]
    ): Promise<void> {
        while (
            !this.verificarTipoSimboloAtual(tiposDeSimbolos.CHAVE_DIREITA) &&
            !this.estaNoFinal()
        ) {
            if (
                this.simbolos[this.atual].tipo === tiposDeSimbolos.COMENTARIO ||
                this.simbolos[this.atual].tipo === tiposDeSimbolos.LINHA_COMENTARIO
            ) {
                this.avancarEDevolverAnterior();
                continue;
            }

            let docAtual: ComentarioComoConstruto | undefined = undefined;
            if (this.simbolos[this.atual].tipo === tiposDeSimbolos.DOCUMENTARIO) {
                const simboloDoc = this.avancarEDevolverAnterior();
                docAtual = new ComentarioComoConstruto(simboloDoc);
            }

            if (this.simbolos[this.atual].tipo === tiposDeSimbolos.ARROBA) {
                await this.resolverDecoradores();
                continue;
            }

            const tipoAtual = this.simbolos[this.atual].tipo;
            const tipoProximo = this.simbolos[this.atual + 1]?.tipo;
            const ehBlocoAcesso =
                [tiposDeSimbolos.PRIVADO, tiposDeSimbolos.PROTEGIDO].includes(tipoAtual) &&
                tipoProximo === tiposDeSimbolos.CHAVE_ESQUERDA;
            const ehBlocoEstatico =
                tipoAtual === tiposDeSimbolos.ESTATICO && tipoProximo === tiposDeSimbolos.CHAVE_ESQUERDA;
            const ehBlocoAbstrato =
                tipoAtual === tiposDeSimbolos.ABSTRATO && tipoProximo === tiposDeSimbolos.CHAVE_ESQUERDA;

            if (ehBlocoAcesso) {
                const novoAcesso: 'privado' | 'protegido' =
                    tipoAtual === tiposDeSimbolos.PRIVADO ? 'privado' : 'protegido';
                this.avancarEDevolverAnterior();
                this.consumir(tiposDeSimbolos.CHAVE_ESQUERDA, "Esperado '{' após modificador de acesso de bloco.");
                await this.compreenderMembros(novoAcesso, ehEstaticoPadrao, ehAbstratoPadrao, ehAbstrata, ehEstrangeira, metodos, propriedades);
                this.consumir(tiposDeSimbolos.CHAVE_DIREITA, "Esperado '}' para fechar bloco de modificador de acesso.");
                continue;
            }

            if (ehBlocoEstatico) {
                this.avancarEDevolverAnterior();
                this.consumir(tiposDeSimbolos.CHAVE_ESQUERDA, "Esperado '{' após 'estático'.");
                await this.compreenderMembros(acessoPadrao, true, ehAbstratoPadrao, ehAbstrata, ehEstrangeira, metodos, propriedades);
                this.consumir(tiposDeSimbolos.CHAVE_DIREITA, "Esperado '}' para fechar bloco estático.");
                continue;
            }

            if (ehBlocoAbstrato) {
                this.avancarEDevolverAnterior();
                this.consumir(tiposDeSimbolos.CHAVE_ESQUERDA, "Esperado '{' após 'abstrato'.");
                await this.compreenderMembros(acessoPadrao, ehEstaticoPadrao, true, ehAbstrata, ehEstrangeira, metodos, propriedades);
                this.consumir(tiposDeSimbolos.CHAVE_DIREITA, "Esperado '}' para fechar bloco abstrato.");
                continue;
            }

            const modificadorAcesso: 'privado' | 'protegido' | 'publico' = acessoPadrao;
            const ehEstatico = ehEstaticoPadrao;

            if (this.simbolos[this.atual].tipo === tiposDeSimbolos.OPERADOR) {
                await this.analisarMembroOperador(ehEstatico, modificadorAcesso, metodos, docAtual);
                continue;
            }

            const proximoSimbolo = this.simbolos[this.atual + 1];
            switch (proximoSimbolo?.tipo) {
                case tiposDeSimbolos.PARENTESE_ESQUERDO:
                    await this.analisarMembroMetodo(ehEstatico, modificadorAcesso, ehAbstratoPadrao, ehAbstrata, ehEstrangeira, metodos, docAtual);
                    break;
                case tiposDeSimbolos.DOIS_PONTOS:
                    await this.analisarMembroPropriedade(ehEstatico, modificadorAcesso, metodos, propriedades, docAtual);
                    break;
                default:
                    throw this.erro(this.simbolos[this.atual], 'Esperado definição de método ou propriedade.');
            }
        }
    }

    override async declaracaoDeClasse(): Promise<Classe> {
        // Modificadores opcionais no nível da classe: `abstrata`, `estrangeira` e/ou `estática`.
        // Sintaxe: `classe abstrata NomeDaClasse`, `classe estrangeira NomeDaClasse`, etc.
        let ehAbstrata = false;
        let ehEstrangeira = false;
        let ehEstatica = false;
        if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.ABSTRATO)) ehAbstrata = true;
        if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.ESTRANGEIRA)) ehEstrangeira = true;
        if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.ESTATICO)) ehEstatica = true;
        // Também permite a ordem invertida: `classe estática abstrata`
        if (!ehAbstrata && this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.ABSTRATO))
            ehAbstrata = true;

        const simbolo: SimboloInterface = this.consumir(
            tiposDeSimbolos.IDENTIFICADOR,
            'Esperado nome da classe.'
        );
        // Pré-registro para permitir auto-referência no corpo da própria classe,
        // como em `MinhaClasse.propriedadeEstatica` dentro de métodos.
        this.tiposDefinidosEmCodigo[simbolo.lexema] =
            this.tiposDefinidosEmCodigo[simbolo.lexema] ?? ({} as any);
        const pilhaDecoradoresClasse = Array.from(this.pilhaDecoradores);

        // Verificar `herda SuperclasseA, SuperclasseB`
        const superClasses: Variavel[] = [];
        if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.HERDA)) {
            do {
                const simboloSuperclasse = this.consumir(
                    tiposDeSimbolos.IDENTIFICADOR,
                    'Esperado nome da Superclasse.'
                );
                if (superClasses.length === 0) {
                    this.superclasseAtual = simboloSuperclasse.lexema;
                }
                superClasses.push(
                    new Variavel(
                        this.hashArquivo,
                        this.simbolos[this.atual - 1],
                        simboloSuperclasse.lexema
                    )
                );
            } while (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.VIRGULA));
        }

        // Verificar `implementa InterfaceA, InterfaceB`
        const implementaInterfaces: SimboloInterface[] = [];
        if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.IMPLEMENTA)) {
            do {
                implementaInterfaces.push(
                    this.consumir(
                        tiposDeSimbolos.IDENTIFICADOR,
                        'Esperado nome de interface após "implementa".'
                    )
                );
            } while (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.VIRGULA));
        }

        // Verificar `mescla MisturávelA, MisturávelB`
        const mesclas: Variavel[] = [];
        if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.MESCLA)) {
            do {
                const simboloMisturavel = this.consumir(
                    tiposDeSimbolos.IDENTIFICADOR,
                    'Esperado nome de classe após "mescla".'
                );
                mesclas.push(
                    new Variavel(
                        this.hashArquivo,
                        this.simbolos[this.atual - 1],
                        simboloMisturavel.lexema
                    )
                );
            } while (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.VIRGULA));
        }

        this.consumir(tiposDeSimbolos.CHAVE_ESQUERDA, "Esperado '{' antes do escopo da classe.");

        this.pilhaDecoradores = [];
        const metodos: FuncaoDeclaracao[] = [];
        const propriedades: PropriedadeClasse[] = [];

        this.metodosClasseAtualEmAnalise = metodos;
        this.propriedadesClasseAtualEmAnalise = propriedades;
        this.nomeClasseAtualEmAnalise = simbolo.lexema;
        await this.compreenderMembros('publico', false, false, ehAbstrata, ehEstrangeira, metodos, propriedades);

        this.consumir(tiposDeSimbolos.CHAVE_DIREITA, "Esperado '}' após o escopo da classe.");

        // Verificação em tempo de análise: classe deve implementar todos os contratos das interfaces.
        const linhaFinalClasse = this.simbolos[this.atual - 1].linha;
        for (const nomeInterface of implementaInterfaces) {
            const interfaceDecl = this.interfacesDeclaradas[nomeInterface.lexema];
            if (!interfaceDecl) {
                this.erros.push(
                    this.erro(
                        nomeInterface,
                        `Interface '${nomeInterface.lexema}' não foi declarada antes da classe '${simbolo.lexema}'.`
                    )
                );
                continue;
            }

            const membrosFaltando: MembroInterfaceFaltandoInterface[] = [];

            for (const assinatura of interfaceDecl.metodos) {
                const nomeMetodo = assinatura.nome.lexema;
                const implementado = metodos.some((m) => m.simbolo.lexema === nomeMetodo);
                if (!implementado) {
                    membrosFaltando.push({
                        tipo: 'metodo',
                        nome: nomeMetodo,
                        parametros: assinatura.parametros.map((p) => ({
                            nome: p.nome.lexema,
                            tipoDado: p.tipoDado,
                        })),
                        tipoRetorno: assinatura.tipoRetorno,
                    });
                }
            }

            for (const prop of interfaceDecl.propriedades) {
                const nomeProp = prop.nome.lexema;
                const implementada = propriedades.some((p) => p.nome.lexema === nomeProp);
                if (!implementada) {
                    membrosFaltando.push({
                        tipo: 'propriedade',
                        nome: nomeProp,
                        tipoPropriedade: prop.tipo,
                    });
                }
            }

            if (membrosFaltando.length > 0) {
                const correcaoSugerida: CorrecaoImplementacaoInterface = {
                    tipo: 'implementar-interface',
                    nomeInterface: nomeInterface.lexema,
                    nomeClasse: simbolo.lexema,
                    membrosFaltando,
                    linhaFinalClasse,
                };
                for (const membro of membrosFaltando) {
                    const mensagem =
                        membro.tipo === 'metodo'
                            ? `Classe '${simbolo.lexema}' não implementa o método '${membro.nome}' exigido pela interface '${nomeInterface.lexema}'.`
                            : `Classe '${simbolo.lexema}' não declara a propriedade '${membro.nome}' exigida pela interface '${nomeInterface.lexema}'.`;
                    const erro = this.erro(simbolo, mensagem);
                    erro.correcaoSugerida = correcaoSugerida;
                    this.erros.push(erro);
                }
            }
        }

        const definicaoClasse = new Classe(
            simbolo,
            superClasses,
            metodos,
            propriedades,
            pilhaDecoradoresClasse,
            ehAbstrata,
            ehEstrangeira,
            ehEstatica,
            implementaInterfaces,
            mesclas
        );
        this.tiposDefinidosEmCodigo[definicaoClasse.simbolo.lexema] = definicaoClasse;
        this.superclasseAtual = undefined;
        this.metodosClasseAtualEmAnalise = undefined;
        this.propriedadesClasseAtualEmAnalise = undefined;
        this.nomeClasseAtualEmAnalise = undefined;
        return definicaoClasse;
    }

    /**
     * Analisa uma declaração de extensão:
     * `extensão [global] de <tipo> { <métodos> }`
     */
    async declaracaoDeExtensao(): Promise<Extensao> {
        let ehGlobal = false;
        if (
            this.simbolos[this.atual].tipo === tiposDeSimbolos.IDENTIFICADOR &&
            this.simbolos[this.atual].lexema === 'global'
        ) {
            this.avancarEDevolverAnterior();
            ehGlobal = true;
        }

        this.consumir(tiposDeSimbolos.DE, "Esperado 'de' após 'extensão'.");
        const simboloTipo = this.consumir(
            tiposDeSimbolos.IDENTIFICADOR,
            "Esperado nome do tipo após 'de'."
        );
        this.consumir(tiposDeSimbolos.CHAVE_ESQUERDA, "Esperado '{' após o nome do tipo.");

        const metodos: FuncaoDeclaracao[] = [];
        const nomeTipo = simboloTipo.lexema;
        if (!this.primitivasConhecidas[nomeTipo]) {
            this.primitivasConhecidas[nomeTipo] = {};
        }

        while (
            !this.verificarTipoSimboloAtual(tiposDeSimbolos.CHAVE_DIREITA) &&
            !this.estaNoFinal()
        ) {
            // Pular comentários dentro do corpo da extensão.
            if (
                this.simbolos[this.atual].tipo === tiposDeSimbolos.COMENTARIO ||
                this.simbolos[this.atual].tipo === tiposDeSimbolos.LINHA_COMENTARIO
            ) {
                this.avancarEDevolverAnterior();
                continue;
            }

            // Apenas métodos são suportados em extensões.
            const proximoSimbolo = this.simbolos[this.atual + 1];
            if (proximoSimbolo?.tipo !== tiposDeSimbolos.PARENTESE_ESQUERDO) {
                throw this.erro(
                    this.simbolos[this.atual],
                    'Esperado declaração de método na extensão.'
                );
            }

            const nomeMetodo = this.avancarEDevolverAnterior();
            this.consumir(tiposDeSimbolos.PARENTESE_ESQUERDO, "Esperado '(' após nome do método.");
            let params: ParametroInterface[] = [];
            if (!this.verificarTipoSimboloAtual(tiposDeSimbolos.PARENTESE_DIREITO)) {
                params = await this.logicaComumParametros();
            }
            this.consumir(
                tiposDeSimbolos.PARENTESE_DIREITO,
                "Esperado ')' após parâmetros do método."
            );

            let tipoRetorno = 'qualquer';
            let definicaoExplicitaDeTipo = false;
            if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.DOIS_PONTOS)) {
                tipoRetorno = this.verificarDefinicaoTipoAtual();
                this.avancarEDevolverAnterior();
                definicaoExplicitaDeTipo = true;
            }

            this.consumir(tiposDeSimbolos.CHAVE_ESQUERDA, "Esperado '{' antes do corpo do método.");
            const corpo = await this.blocoComTipoRetorno(tipoRetorno);

            let expressoesRetorna: any[] = [];
            for (const declaracao of corpo) {
                expressoesRetorna = expressoesRetorna.concat(buscarRetornos(declaracao));
            }
            const tiposRetornos = unificarGrafiasNumero(
                new Set(expressoesRetorna.filter((e) => e.tipo !== 'qualquer').map((e) => e.tipo))
            );
            tiposRetornos.delete('qualquer');
            if (tipoRetorno === 'qualquer' && !definicaoExplicitaDeTipo) {
                tipoRetorno = inferirTipoRetorno(tiposRetornos, corpo);
            }

            if (tipoRetorno === 'real') {
                for (const retorno of expressoesRetorna) {
                    retorno.valor = this.garantirTipoReal(retorno.valor);
                }
            }

            const corpoFuncao = new FuncaoConstruto(
                this.hashArquivo,
                nomeMetodo.linha,
                params,
                corpo,
                tipoRetorno,
                definicaoExplicitaDeTipo
            );
            const tipoDaFuncao = `função<${tipoRetorno}>`;
            const metodo = new FuncaoDeclaracao(nomeMetodo, corpoFuncao, tipoDaFuncao);
            metodos.push(metodo);

            const argumentos = params.map(
                (parametro) =>
                    new InformacaoElementoSintatico(
                        parametro.nome.lexema,
                        parametro.tipoDado || 'qualquer',
                        parametro.valorPadrao === undefined
                    )
            );

            this.primitivasConhecidas[nomeTipo][nomeMetodo.lexema] =
                new InformacaoElementoSintatico(nomeMetodo.lexema, tipoRetorno, true, argumentos);
        }

        this.consumir(tiposDeSimbolos.CHAVE_DIREITA, "Esperado '}' ao final da extensão.");
        return new Extensao(simboloTipo, metodos, ehGlobal, this.hashArquivo);
    }

    /**
     * Declarações fora de bloco precisam ser verificadas primeiro por
     * uma série de motivos, como, por exemplo:
     *
     * - Não é possível declarar uma classe/função dentro de um bloco `enquanto`,
     *   `fazer ... enquanto`, `para`, `escolha`, etc;
     * - Qualquer declaração pode ter um decorador.
     * @returns Uma função ou classe se o símbolo atual resolver aqui.
     *          O retorno de `resolverDeclaracao()` em caso contrário.
     * @see resolverDeclaracao
     * @see resolverDecoradores
     */
    override async resolverDeclaracaoForaDeBloco(): Promise<Declaracao | Declaracao[] | undefined> {
        const indiceInicioDeclaracao = this.atual;
        try {
            while (this.verificarTipoSimboloAtual(tiposDeSimbolos.ARROBA)) {
                await this.resolverDecoradores();
            }

            // Documentário (/** ... */) antes de uma declaração de função.
            let documentacaoTopo: ComentarioComoConstruto | undefined = undefined;
            if (this.verificarTipoSimboloAtual(tiposDeSimbolos.DOCUMENTARIO)) {
                const simboloDoc = this.avancarEDevolverAnterior();
                documentacaoTopo = new ComentarioComoConstruto(simboloDoc);
            }

            // Decoradores podem aparecer após um documentário.
            while (this.verificarTipoSimboloAtual(tiposDeSimbolos.ARROBA)) {
                await this.resolverDecoradores();
            }

            if (
                this.verificarTipoSimboloAtual(tiposDeSimbolos.FUNCAO) ||
                this.verificarTipoSimboloAtual(tiposDeSimbolos.FUNÇÃO)
            ) {
                if (this.verificarTipoProximoSimbolo(tiposDeSimbolos.DE)) {
                    this.avancarEDevolverAnterior(); // `função`
                    this.avancarEDevolverAnterior(); // `de`
                    const simboloDecorador = this.consumir(
                        tiposDeSimbolos.IDENTIFICADOR,
                        "Esperado 'decorador' após 'função de'."
                    );

                    if (simboloDecorador.lexema !== 'decorador') {
                        throw this.erro(simboloDecorador, "Esperado 'decorador' após 'função de'.");
                    }

                    const declaracaoFuncao = (await this.funcao('funcao')) as FuncaoDeclaracao;
                    declaracaoFuncao.eFuncaoDeDecorador = true;
                    declaracaoFuncao.documentacao = documentacaoTopo;
                    return declaracaoFuncao;
                }

                if (this.verificarTipoProximoSimbolo(tiposDeSimbolos.IDENTIFICADOR)) {
                    this.avancarEDevolverAnterior();
                    const declaracaoFuncao = (await this.funcao('funcao')) as FuncaoDeclaracao;
                    declaracaoFuncao.documentacao = documentacaoTopo;
                    return declaracaoFuncao;
                }
            }

            if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.CLASSE)) {
                return await this.declaracaoDeClasse();
            }

            if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.INTERFACE)) {
                return await this.declaracaoDeInterface();
            }

            if (this.verificarSeSimboloAtualEIgualA(tiposDeSimbolos.EXTENSAO)) {
                return await this.declaracaoDeExtensao();
            }

            return await this.resolverDeclaracao();
        } catch (erro: any) {
            // Erros internos (por exemplo, leitura de um símbolo além do fim da
            // lista) quando a entrada termina antes da hora viram erro de sintaxe (issue #1503).
            const erroFinal =
                erro instanceof TypeError && this.atual >= this.simbolos.length
                    ? this.erroFimInesperado()
                    : erro;
            this.sincronizar(indiceInicioDeclaracao);
            this.erros.push(erroFinal);
            return undefined;
        }
    }

    /**
     * Erro de sintaxe para entrada que termina antes da hora, como `escreva(`.
     * Aponta para a linha do último símbolo (issue #1503).
     * @returns {ErroAvaliadorSintatico} O erro.
     */
    protected erroFimInesperado(): ErroAvaliadorSintatico {
        return this.erro(this.simbolos[this.simbolos.length - 1], 'Fim inesperado do arquivo.');
    }

    /**
     * Indica se o nome é um tipo definido em código (classe, interface ou classe em
     * declaração). Ferramentas como editores podem registrar em `tiposDefinidosEmCodigo`
     * também funções, variáveis e constantes importadas, que não são tipos: um
     * identificador desses tem o tipo do próprio valor, não o seu nome.
     */
    protected ehTipoDefinidoEmCodigo(nome: string): boolean {
        if (!(nome in this.tiposDefinidosEmCodigo)) {
            return false;
        }
        const declaracao = this.tiposDefinidosEmCodigo[nome];
        return !(
            declaracao instanceof FuncaoDeclaracao ||
            declaracao instanceof Var ||
            declaracao instanceof Const
        );
    }

    /**
     * Usado quando há erros na avaliação sintática.
     * Garante que o avaliador sintático não entre em _loop_ infinito.
     * @param indiceInicioDeclaracao Índice do símbolo em que começou a declaração
     *        com erro. Se a análise já passou dele e o símbolo atual inicia uma
     *        nova declaração (ex.: `var x = (1 +` seguido de `constante ...`),
     *        esse símbolo não é descartado. Sem o índice, ou sem progresso, ao
     *        menos um símbolo é sempre consumido.
     * @returns Sempre retorna `void`.
     */
    protected sincronizar(indiceInicioDeclaracao?: number): void {
        if (this.estaNoFinal()) {
            return;
        }

        const houveProgresso =
            indiceInicioDeclaracao !== undefined && this.atual > indiceInicioDeclaracao;
        if (houveProgresso && this.iniciaDeclaracao(this.simbolos[this.atual].tipo)) {
            return;
        }

        this.avancarEDevolverAnterior(); // avança além do token com erro

        while (!this.estaNoFinal()) {
            // Um ponto-e-vírgula já consumido indica fronteira limpa entre declarações.
            if (this.simbolos[this.atual].tipo === tiposDeSimbolos.PONTO_E_VIRGULA) return;

            // Uma palavra-chave de início de declaração ou fecha-chave à frente:
            // retorna SEM consumir o token, para que o chamador o analise normalmente.
            const tipo = this.simbolos[this.atual].tipo;
            if (tipo === tiposDeSimbolos.CHAVE_DIREITA || this.iniciaDeclaracao(tipo)) {
                return;
            }

            this.avancarEDevolverAnterior();
        }
    }

    /**
     * Palavras reservadas que iniciam uma declaração: pontos seguros para
     * retomar a análise após um erro.
     */
    protected iniciaDeclaracao(tipoSimbolo: string): boolean {
        switch (tipoSimbolo) {
            case tiposDeSimbolos.CLASSE:
            case tiposDeSimbolos.FUNCAO:
            case tiposDeSimbolos.FUNÇÃO:
            case tiposDeSimbolos.VARIAVEL:
            case tiposDeSimbolos.CONSTANTE:
            case tiposDeSimbolos.INTERFACE:
            case tiposDeSimbolos.EXTENSAO:
            case tiposDeSimbolos.IMPORTAR:
            case tiposDeSimbolos.PARA:
            case tiposDeSimbolos.SE:
            case tiposDeSimbolos.ENQUANTO:
            case tiposDeSimbolos.FAZER:
            case tiposDeSimbolos.ESCOLHA:
            case tiposDeSimbolos.TENTE:
            case tiposDeSimbolos.ESCREVA:
            case tiposDeSimbolos.RETORNA:
                return true;
            default:
                return false;
        }
    }

    protected encontrarIndiceAposFechamentoDeBloco(indiceAbertura: number): number {
        let aberturasPendentes = 1;

        for (let indice = indiceAbertura + 1; indice < this.simbolos.length; indice++) {
            if (this.simbolos[indice].tipo === tiposDeSimbolos.CHAVE_ESQUERDA) {
                aberturasPendentes++;
            } else if (this.simbolos[indice].tipo === tiposDeSimbolos.CHAVE_DIREITA) {
                aberturasPendentes--;
                if (aberturasPendentes === 0) {
                    return indice + 1;
                }
            }
        }

        return this.simbolos.length;
    }

    /**
     * Todas as resoluções triviais da linguagem, ou seja, todas as
     * resoluções que podem ocorrer dentro ou fora de um bloco.
     * @returns Normalmente uma `Declaracao`, mas há casos em que
     * outros objetos podem ser retornados.
     * @see resolverDeclaracaoForaDeBloco para as declarações que não podem
     * ocorrer em blocos de escopo elementares.
     */
    protected async resolverDeclaracao(): Promise<Declaracao | Declaracao[]> {
        switch (this.simbolos[this.atual].tipo) {
            case tiposDeSimbolos.AJUDA:
                return await this.declaracaoAjuda();
            case tiposDeSimbolos.ASSERCAO:
                this.avancarEDevolverAnterior();
                return await this.declaracaoAssercao();
            case tiposDeSimbolos.CHAVE_ESQUERDA:
                return await this.declaracaoBloco();
            case tiposDeSimbolos.COMENTARIO:
                return this.declaracaoComentarioUmaLinha();
            case tiposDeSimbolos.DOCUMENTARIO: {
                const simboloDocumentario = this.avancarEDevolverAnterior();
                // Se o próximo token for uma declaração de função com identificador,
                // anexa o documentário como documentação da função.
                if (
                    (this.verificarTipoSimboloAtual(tiposDeSimbolos.FUNCAO) ||
                        this.verificarTipoSimboloAtual(tiposDeSimbolos.FUNÇÃO)) &&
                    this.verificarTipoProximoSimbolo(tiposDeSimbolos.IDENTIFICADOR)
                ) {
                    this.avancarEDevolverAnterior();
                    const declaracaoFuncao = (await this.funcao('funcao')) as FuncaoDeclaracao;
                    declaracaoFuncao.documentacao = new ComentarioComoConstruto(
                        simboloDocumentario
                    );
                    return declaracaoFuncao;
                }

                return new Comentario(
                    simboloDocumentario.hashArquivo,
                    simboloDocumentario.linha,
                    simboloDocumentario.literal,
                    false
                );
            }
            case tiposDeSimbolos.CONSTANTE:
                this.avancarEDevolverAnterior();
                return await this.declaracaoDeConstantes();
            case tiposDeSimbolos.CONTINUA:
                this.avancarEDevolverAnterior();
                return this.declaracaoContinua();
            case tiposDeSimbolos.ENQUANTO:
                this.avancarEDevolverAnterior();
                return await this.declaracaoEnquanto();
            case tiposDeSimbolos.ESCOLHA:
                this.avancarEDevolverAnterior();
                return await this.declaracaoEscolha();
            case tiposDeSimbolos.ESCREVA:
                this.avancarEDevolverAnterior();
                return await this.declaracaoEscreva();
            case tiposDeSimbolos.FALHAR:
                this.avancarEDevolverAnterior();
                return await this.declaracaoFalhar();
            case tiposDeSimbolos.FAZER:
                const simboloFazer = this.avancarEDevolverAnterior();
                return await this.declaracaoFazer(simboloFazer);
            case tiposDeSimbolos.IMPORTAR:
                this.avancarEDevolverAnterior();
                return await this.declaracaoImportar();
            case tiposDeSimbolos.LINHA_COMENTARIO:
                return this.declaracaoComentarioMultilinha();
            case tiposDeSimbolos.PARA:
                this.avancarEDevolverAnterior();
                return await this.declaracaoPara();
            case tiposDeSimbolos.SUSTAR:
                this.avancarEDevolverAnterior();
                return this.declaracaoSustar();
            case tiposDeSimbolos.SE:
                this.avancarEDevolverAnterior();
                return await this.declaracaoSe();
            case tiposDeSimbolos.RETORNA:
                this.avancarEDevolverAnterior();
                return await this.declaracaoRetorna();
            case tiposDeSimbolos.TENDO:
                this.avancarEDevolverAnterior();
                return await this.declaracaoTendoComo();
            case tiposDeSimbolos.TENTE:
                this.avancarEDevolverAnterior();
                return await this.declaracaoTente();
            case tiposDeSimbolos.VARIAVEL:
                this.avancarEDevolverAnterior();
                return await this.declaracaoDeVariaveis();
        }

        const simboloAtual = this.simbolos[this.atual];
        if (simboloAtual.tipo === tiposDeSimbolos.IDENTIFICADOR) {
            // Pela gramática, a seguinte situação não pode ocorrer:
            // 1. O símbolo anterior ser um identificador; e
            // 2. O símbolo anterior estar na mesma linha do identificador atual.

            const simboloAnterior = this.simbolos[this.atual - 1];
            if (
                !!simboloAnterior &&
                simboloAnterior.tipo === tiposDeSimbolos.IDENTIFICADOR &&
                simboloAnterior.linha === simboloAtual.linha
            ) {
                throw this.erro(
                    this.simbolos[this.atual],
                    'Não é permitido ter dois identificadores seguidos na mesma linha.'
                );
            }
        }

        return await this.declaracaoExpressao();
    }

    async declaracaoAjuda(): Promise<Ajuda> {
        const simboloAjuda = this.avancarEDevolverAnterior();

        if (
            this.estaNoFinal() ||
            this.simbolos[this.atual].tipo !== tiposDeSimbolos.PARENTESE_ESQUERDO
        ) {
            return new Ajuda(simboloAjuda.hashArquivo, simboloAjuda.linha, undefined, false);
        }

        this.avancarEDevolverAnterior(); // parêntese esquerdo

        if (this.simbolos[this.atual].tipo === tiposDeSimbolos.PARENTESE_DIREITO) {
            this.avancarEDevolverAnterior();
            return new Ajuda(simboloAjuda.hashArquivo, simboloAjuda.linha, undefined, true);
        }

        const topicoPalavraChave = this.tentarResolverTopicoAjudaPalavraChave();
        if (topicoPalavraChave) {
            this.consumir(
                tiposDeSimbolos.PARENTESE_DIREITO,
                `Esperado parêntese direito após expressão usada como argumento em ajuda(). Atual: ${this.simbolos[this.atual].lexema}.`
            );

            return new Ajuda(simboloAjuda.hashArquivo, simboloAjuda.linha, topicoPalavraChave);
        }

        const expressaoAjuda = await this.expressao();
        this.consumir(
            tiposDeSimbolos.PARENTESE_DIREITO,
            `Esperado parêntese direito após expressão usada como argumento em ajuda(). Atual: ${this.simbolos[this.atual].lexema}.`
        );

        return new Ajuda(simboloAjuda.hashArquivo, simboloAjuda.linha, expressaoAjuda);
    }

    /**
     * Inicializa o primeiro nível da pilha de escopos, normalmente com ítens da biblioteca global.
     * É separada da inicialização do avaliador sintático, pois é necessário manipular essa
     * inicialização de outra forma em `delegua-node`.
     */
    /**
     * Registra antecipadamente, com tipo 'qualquer', os nomes das funções
     * declaradas no nível superior do arquivo. Assim, uma função (ou método)
     * pode chamar outra função declarada mais adiante no mesmo arquivo, como
     * ocorre em tempo de execução. O tipo real é registrado quando a
     * declaração da função é efetivamente avaliada.
     */
    protected predeclararFuncoesDeNivelSuperior() {
        this.predeclararFuncoes(0);
    }

    /**
     * Registra antecipadamente, com tipo 'qualquer', os nomes das funções
     * declaradas diretamente em um bloco, a partir de um símbolo inicial e
     * até o fechamento do bloco (ou o fim do arquivo, no nível superior).
     * @param {number} inicio O índice do primeiro símbolo do bloco.
     */
    protected predeclararFuncoes(inicio: number) {
        let profundidade = 0;
        for (let i = inicio; i < this.simbolos.length - 1; i++) {
            const simbolo = this.simbolos[i];
            switch (simbolo.tipo) {
                case tiposDeSimbolos.CHAVE_ESQUERDA:
                    profundidade++;
                    break;
                case tiposDeSimbolos.CHAVE_DIREITA:
                    profundidade--;
                    if (profundidade < 0) return;
                    break;
                case tiposDeSimbolos.FUNCAO:
                case tiposDeSimbolos.FUNÇÃO:
                    const proximo = this.simbolos[i + 1];
                    if (profundidade === 0 && proximo.tipo === tiposDeSimbolos.IDENTIFICADOR) {
                        this.pilhaEscopos.definirInformacoesVariavel(
                            proximo.lexema,
                            new InformacaoElementoSintatico(proximo.lexema, 'qualquer')
                        );
                    }
                    break;
            }
        }
    }

    protected inicializarPilhaEscopos() {
        this.pilhaEscopos = new PilhaEscopos();
        this.pilhaEscopos.empilhar(new InformacaoEscopo());

        // Funções nativas de Delégua
        this.pilhaEscopos.definirInformacoesVariavel(
            'aleatorio',
            new InformacaoElementoSintatico('aleatorio', 'número')
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'aleatório',
            new InformacaoElementoSintatico('aleatório', 'número')
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'aleatorioEntre',
            new InformacaoElementoSintatico('aleatorioEntre', 'número', true, [
                new InformacaoElementoSintatico('minimo', 'número'),
                new InformacaoElementoSintatico('maximo', 'número'),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'aleatórioEntre',
            new InformacaoElementoSintatico('aleatórioEntre', 'número', true, [
                new InformacaoElementoSintatico('minimo', 'número'),
                new InformacaoElementoSintatico('maximo', 'número'),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'algum',
            new InformacaoElementoSintatico('algum', 'lógico', true, [
                new InformacaoElementoSintatico('vetor', 'qualquer[]'),
                new InformacaoElementoSintatico('funcaoPesquisa', 'função'),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'arredondar',
            new InformacaoElementoSintatico('arredondar', 'número', true, [
                new InformacaoElementoSintatico('numero', 'número'),
                new InformacaoElementoSintatico('casasDecimais', 'número'),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'clonar',
            new InformacaoElementoSintatico('clonar', 'qualquer', true, [
                new InformacaoElementoSintatico('valor', 'qualquer'),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'encontrar',
            new InformacaoElementoSintatico('encontrar', 'qualquer', true, [
                new InformacaoElementoSintatico('vetor', 'qualquer[]'),
                new InformacaoElementoSintatico('funcaoPesquisa', 'função'),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'encontrarIndice',
            new InformacaoElementoSintatico('encontrarIndice', 'inteiro', true, [
                new InformacaoElementoSintatico('vetor', 'qualquer[]'),
                new InformacaoElementoSintatico('funcaoPesquisa', 'função'),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'encontrarÍndice',
            new InformacaoElementoSintatico('encontrarÍndice', 'inteiro', true, [
                new InformacaoElementoSintatico('vetor', 'qualquer[]'),
                new InformacaoElementoSintatico('funcaoPesquisa', 'função'),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'encontrarUltimo',
            new InformacaoElementoSintatico('encontrarUltimo', 'inteiro', true, [
                new InformacaoElementoSintatico('vetor', 'qualquer[]'),
                new InformacaoElementoSintatico('funcaoPesquisa', 'função'),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'encontrarÚltimo',
            new InformacaoElementoSintatico('encontrarÚltimo', 'inteiro', true, [
                new InformacaoElementoSintatico('vetor', 'qualquer[]'),
                new InformacaoElementoSintatico('funcaoPesquisa', 'função'),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'encontrarUltimoIndice',
            new InformacaoElementoSintatico('encontrarUltimoIndice', 'inteiro', true, [
                new InformacaoElementoSintatico('vetor', 'qualquer[]'),
                new InformacaoElementoSintatico('funcaoPesquisa', 'função'),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'encontrarÚltimoÍndice',
            new InformacaoElementoSintatico('encontrarÚltimoÍndice', 'inteiro', true, [
                new InformacaoElementoSintatico('vetor', 'qualquer[]'),
                new InformacaoElementoSintatico('funcaoPesquisa', 'função'),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'filtrarPor',
            new InformacaoElementoSintatico('filtrarPor', 'qualquer[]', true, [
                new InformacaoElementoSintatico('vetor', 'qualquer[]'),
                new InformacaoElementoSintatico('funcaoFiltragem', 'função'),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'incluido',
            new InformacaoElementoSintatico('incluido', 'lógico', true, [
                new InformacaoElementoSintatico('vetor', 'qualquer[]'),
                new InformacaoElementoSintatico('valor', 'qualquer'),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'incluído',
            new InformacaoElementoSintatico('incluído', 'lógico', true, [
                new InformacaoElementoSintatico('vetor', 'qualquer[]'),
                new InformacaoElementoSintatico('valor', 'qualquer'),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'inteiro',
            new InformacaoElementoSintatico('inteiro', 'inteiro', true, [
                new InformacaoElementoSintatico('valor', 'qualquer'),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'logico',
            new InformacaoElementoSintatico('logico', 'lógico', true, [
                new InformacaoElementoSintatico('valor', 'qualquer'),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'lógico',
            new InformacaoElementoSintatico('lógico', 'lógico', true, [
                new InformacaoElementoSintatico('valor', 'qualquer'),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'longo',
            new InformacaoElementoSintatico('longo', 'longo', true, [
                new InformacaoElementoSintatico('valor', 'qualquer'),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'intervalo',
            new InformacaoElementoSintatico('intervalo', 'inteiro[]', true, [
                new InformacaoElementoSintatico('valorInicial', 'qualquer'),
                new InformacaoElementoSintatico('valorFinal', 'qualquer', false),
                new InformacaoElementoSintatico('valorPasso', 'qualquer', false),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'mapear',
            new InformacaoElementoSintatico('mapear', 'qualquer[]', true, [
                new InformacaoElementoSintatico('vetor', 'qualquer[]'),
                new InformacaoElementoSintatico('funcaoMapeamento', 'função'),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'maximo',
            new InformacaoElementoSintatico('maximo', 'qualquer', true, [
                new InformacaoElementoSintatico('vetor', 'qualquer[]'),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'máximo',
            new InformacaoElementoSintatico('máximo', 'qualquer', true, [
                new InformacaoElementoSintatico('vetor', 'qualquer[]'),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'minimo',
            new InformacaoElementoSintatico('minimo', 'qualquer', true, [
                new InformacaoElementoSintatico('vetor', 'qualquer[]'),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'mínimo',
            new InformacaoElementoSintatico('mínimo', 'qualquer', true, [
                new InformacaoElementoSintatico('vetor', 'qualquer[]'),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'numero',
            new InformacaoElementoSintatico('número', 'número', true, [
                new InformacaoElementoSintatico('valorParaConverter', 'qualquer'),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'número',
            new InformacaoElementoSintatico('número', 'número', true, [
                new InformacaoElementoSintatico('valorParaConverter', 'qualquer'),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'ordenar',
            new InformacaoElementoSintatico('ordenar', 'qualquer[]', true, [
                new InformacaoElementoSintatico('vetor', 'qualquer[]'),
                new InformacaoElementoSintatico('funcaoOrdenacao', 'função', false),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'paraCada',
            new InformacaoElementoSintatico('paraCada', 'qualquer[]', true, [
                new InformacaoElementoSintatico('vetor', 'qualquer[]'),
                new InformacaoElementoSintatico('funcaoFiltragem', 'função'),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'primeiroEmCondicao',
            new InformacaoElementoSintatico('primeiroEmCondicao', 'qualquer', true, [
                new InformacaoElementoSintatico('vetor', 'qualquer[]'),
                new InformacaoElementoSintatico('funcaoFiltragem', 'função'),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'primeiroEmCondição',
            new InformacaoElementoSintatico('primeiroEmCondição', 'qualquer', true, [
                new InformacaoElementoSintatico('vetor', 'qualquer[]'),
                new InformacaoElementoSintatico('funcaoFiltragem', 'função'),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'real',
            new InformacaoElementoSintatico('real', 'número', true, [
                new InformacaoElementoSintatico('valorParaConverter', 'qualquer'),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'reduzir',
            new InformacaoElementoSintatico('reduzir', 'qualquer', true, [
                new InformacaoElementoSintatico('vetor', 'qualquer[]'),
                new InformacaoElementoSintatico('funcaoReducao', 'função'),
                new InformacaoElementoSintatico('valorInicial', 'qualquer'),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'somar',
            new InformacaoElementoSintatico('somar', 'número', true, [
                new InformacaoElementoSintatico('vetor', 'qualquer[]'),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'tamanho',
            new InformacaoElementoSintatico('tamanho', 'inteiro', true, [
                new InformacaoElementoSintatico('objeto', 'qualquer'),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'texto',
            new InformacaoElementoSintatico('texto', 'texto', true, [
                new InformacaoElementoSintatico('valorParaConverter', 'qualquer'),
            ])
        );
        // Conversão para caractere (issue #1537).
        this.pilhaEscopos.definirInformacoesVariavel(
            'caractere',
            new InformacaoElementoSintatico('caractere', 'caractere', true, [
                new InformacaoElementoSintatico('valorParaConverter', 'qualquer'),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'todos',
            new InformacaoElementoSintatico('todos', 'lógico', true, [
                new InformacaoElementoSintatico('iteravel', 'qualquer'),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'todosEmCondicao',
            new InformacaoElementoSintatico('todosEmCondicao', 'lógico', true, [
                new InformacaoElementoSintatico('iteravel', 'qualquer'),
                new InformacaoElementoSintatico('funcaoCondicional', 'função'),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'todosEmCondição',
            new InformacaoElementoSintatico('todosEmCondição', 'lógico', true, [
                new InformacaoElementoSintatico('iteravel', 'qualquer'),
                new InformacaoElementoSintatico('funcaoCondicional', 'função'),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'tupla',
            new InformacaoElementoSintatico('tupla', 'tupla', true, [
                new InformacaoElementoSintatico('vetor', 'qualquer[]'),
            ])
        );
        this.pilhaEscopos.definirInformacoesVariavel(
            'vetor',
            new InformacaoElementoSintatico('vetor', 'qualquer[]', true, [
                new InformacaoElementoSintatico('tupla', 'qualquer'),
            ])
        );

        // Classe base global `Objeto`, registrada pelo interpretador em tempo de execução.
        this.pilhaEscopos.definirInformacoesVariavel(
            'Objeto',
            new InformacaoElementoSintatico('Objeto', 'qualquer')
        );

        for (const tipos of Object.values(this.tiposDeFerramentasExternas)) {
            for (const [nomeTipo, tipo] of Object.entries(tipos)) {
                if (!nomeTipo || !tipo) {
                    continue;
                }

                if (nomeTipo in this.tiposDefinidosEmCodigo) {
                    this.erros.push(
                        new ErroAvaliadorSintatico(
                            new Simbolo(tiposDeSimbolos.IDENTIFICADOR, nomeTipo, nomeTipo, 0, 0),
                            `Tipo '${nomeTipo}' de ferramenta externa conflita com tipo já definido em código.`
                        )
                    );
                    continue;
                }

                this.pilhaEscopos.definirInformacoesVariavel(
                    nomeTipo,
                    new InformacaoElementoSintatico(nomeTipo, tipo)
                );
            }
        }
    }

    async analisar(
        retornoLexador: RetornoLexadorInterface<SimboloInterface>,
        hashArquivo: number
    ): Promise<RetornoAvaliadorSintaticoInterface<Declaracao>> {
        const inicioAnalise: [number, number] = hrtime();
        this.erros = [];
        this.atual = 0;
        this.blocos = 0;

        this.hashArquivo = hashArquivo || 0;
        this.simbolos = retornoLexador?.simbolos || [];
        this.pilhaDecoradores = [];
        this.tiposDefinidosEmCodigo = {};
        this.interfacesDeclaradas = {};
        this.pilhaTiposRetorno = [];
        this.montaoTipos = new MontaoTipos();
        this.inicializarPilhaEscopos();
        this.escopoParametrosPendente = undefined;
        this.predeclararFuncoesDeNivelSuperior();

        let declaracoes: Declaracao[] = [];
        while (!this.estaNoFinal()) {
            await this.resolverDecoradores();
            const retornoDeclaracao = await this.resolverDeclaracaoForaDeBloco();
            if (Array.isArray(retornoDeclaracao)) {
                declaracoes = declaracoes.concat(retornoDeclaracao);
            } else if (retornoDeclaracao != null) {
                declaracoes.push(retornoDeclaracao as Declaracao);
            }
        }

        if (this.performance) {
            const deltaAnalise: [number, number] = hrtime(inicioAnalise);
            console.log(
                `[Avaliador Sintático] Tempo para análise: ${deltaAnalise[0] * 1e9 + deltaAnalise[1]}ns`
            );
        }

        return {
            declaracoes: declaracoes,
            erros: this.erros,
        } as RetornoAvaliadorSintaticoInterface<Declaracao>;
    }
}


