import {
    AtribuicaoMultipla,
    AcessoIndiceVariavel,
    AcessoMetodo,
    AcessoMetodoOuPropriedade,
    AcessoPropriedade,
    Agrupamento,
    ArgumentoReferenciaFuncao,
    AjudaComoConstruto,
    AtribuicaoPorIndice,
    Atribuir,
    Binario,
    Chamada,
    DefinirValor,
    Dicionario,
    FormatacaoEscrita,
    FuncaoConstruto,
    Leia,
    Literal,
    Logico,
    ReferenciaFuncao,
    TipoDe,
    Dupla,
    Unario,
    Variavel,
    Vetor,
} from '../construtos';
import {
    Ajuda,
    Bloco,
    Classe,
    Const,
    Declaracao,
    Enquanto,
    Escolha,
    Escreva,
    Expressao,
    Fazer,
    Falhar,
    FuncaoDeclaracao,
    Importar,
    Para,
    ParaCada,
    Retorna,
    Se,
    Tente,
    Var,
    tipoMembroImplicito,
} from '../declaracoes';
import { ParametroInterface, SimboloInterface } from '../interfaces';
import { ConstrutoInterface } from '../interfaces/construtos/construto-interface';
import { DiagnosticoAnalisadorSemanticoInterface, DiagnosticoSeveridade } from '../interfaces/erros';
import { RetornoAnalisadorSemanticoInterface } from '../interfaces/retornos/retorno-analisador-semantico-interface';
import { RetornoQuebra } from '../quebras';
import { buscarRetornos } from '../avaliador-sintatico/comum';
import { MicroAvaliadorSintatico } from '../avaliador-sintatico/micro-avaliador-sintatico';
import { MicroLexador } from '../lexador/micro-lexador';
import { AnalisadorSemanticoBase, tiposNumericosPrimitivos } from './analisador-semantico-base';
import { criarClassesNativas } from './classes-nativas';
import { EscopoVariavel } from './escopo-variavel';
import { FuncaoHipoteticaInterface } from './funcao-hipotetica-interface';
import { GerenciadorEscopos } from './gerenciador-escopos';
import { PilhaVariaveis } from './pilha-variaveis';
import primitivasTexto from '../bibliotecas/primitivas-texto';
import primitivasVetor from '../bibliotecas/primitivas-vetor';
import { Extensao } from '../declaracoes/extensao';
import { ehUmCaractere } from '../interpretador/estruturas/caractere';

/**
 * O Analisador Semântico de Delégua.
 */
export class AnalisadorSemantico extends AnalisadorSemanticoBase {
    pilhaVariaveis: PilhaVariaveis;
    funcoes: { [nomeFuncao: string]: FuncaoHipoteticaInterface };
    classesDeclaradas: Set<string>;
    classesRegistradas: Map<string, Classe>;
    private classesExternasRegistradas: Map<string, Classe>;
    private funcoesImportadasDeTestes: Set<string>;
    classeAtualEmAnalise: Classe | null;
    atual: number;
    diagnosticos: DiagnosticoAnalisadorSemanticoInterface[];

    protected readonly microLexador = new MicroLexador();
    protected readonly microAvaliadorSintatico = new MicroAvaliadorSintatico();

    constructor() {
        super();
        this.pilhaVariaveis = new PilhaVariaveis();
        this.gerenciadorEscopos = new GerenciadorEscopos();
        this.funcoes = {};
        this.classesDeclaradas = new Set<string>();
        this.classesRegistradas = new Map<string, Classe>();
        this.classesExternasRegistradas = new Map<string, Classe>();
        this.funcoesImportadasDeTestes = new Set<string>();
        this.classeAtualEmAnalise = null;
        this.atual = 0;
        this.diagnosticos = [];
    }

    private registrarFuncoesImportadasDeTestes(declaracao: Importar): void {
        const caminho = declaracao.caminho as Literal;
        if (caminho?.valor !== 'testes') {
            return;
        }

        const funcoesDoModulo = ['teste', 'grupo'];
        if (declaracao.simboloTudo) {
            for (const nome of funcoesDoModulo) {
                this.funcoesImportadasDeTestes.add(nome);
            }
            return;
        }

        for (const simboloImportado of declaracao.elementosImportacao || []) {
            if (funcoesDoModulo.includes(simboloImportado.lexema)) {
                this.funcoesImportadasDeTestes.add(simboloImportado.lexema);
            }
        }
    }

    private declararVariaveisImportadas(declaracao: Importar): void {
        if (declaracao.simboloTudo) {
            this.gerenciadorEscopos.declarar(declaracao.simboloTudo.lexema, {
                nome: declaracao.simboloTudo.lexema,
                tipo: 'módulo',
                imutavel: true,
                valor: undefined,
                inicializada: true,
                // Nomes importados para re-exportação são usados por quem importa este módulo.
                usada: declaracao.paraReexportacao === true,
                hashArquivo: declaracao.simboloTudo.hashArquivo,
                linha: declaracao.simboloTudo.linha,
                colunaInicio: declaracao.simboloTudo.colunaInicio,
                colunaFim: declaracao.simboloTudo.colunaFim,
                importada: true,
            });
            return;
        }

        for (const simboloImportado of declaracao.elementosImportacao || []) {
            this.gerenciadorEscopos.declarar(simboloImportado.lexema, {
                nome: simboloImportado.lexema,
                tipo: 'qualquer',
                imutavel: true,
                valor: undefined,
                inicializada: true,
                usada: declaracao.paraReexportacao === true,
                hashArquivo: simboloImportado.hashArquivo,
                linha: simboloImportado.linha,
                colunaInicio: simboloImportado.colunaInicio,
                colunaFim: simboloImportado.colunaFim,
                importada: true,
            });
        }
    }

    override async visitarDeclaracaoImportar(declaracao: Importar): Promise<any> {
        this.declararVariaveisImportadas(declaracao);
        this.registrarFuncoesImportadasDeTestes(declaracao);
        return Promise.resolve();
    }

    registrarClassesExternas(classes: Classe[]): void {
        for (const classe of classes) {
            this.classesExternasRegistradas.set(classe.simbolo.lexema, classe);
        }
    }

    /**
     * Verifica os elementos de um vetor literal atribuído a `inteiro[]` ou `texto[]`.
     * Só aponta elementos cujo tipo é conhecido e incompatível: variáveis,
     * chamadas e acessos de tipo desconhecido não são tratados como erro.
     */
    private verificarElementosVetor(declaracao: Var | Const, vetor: Vetor): void {
        const esperado =
            declaracao.tipo === 'inteiro[]'
                ? { tipos: tiposNumericosPrimitivos, descricao: 'inteiro ou real' }
                : declaracao.tipo === 'texto[]'
                  ? { tipos: ['texto'], descricao: 'texto' }
                  : null;
        if (!esperado) return;

        for (const [indice, elemento] of vetor.elementos.entries()) {
            const tipoElemento = this.obterTipoExpressao(elemento);
            if (!tipoElemento || tipoElemento === 'qualquer' || esperado.tipos.includes(tipoElemento)) {
                continue;
            }
            this.erro(
                declaracao.simbolo,
                `Atribuição inválida para '${declaracao.simbolo.lexema}': é esperado um vetor de ${esperado.descricao}, mas o elemento ${indice + 1} é do tipo ${tipoElemento}.`
            );
            return;
        }
    }

    verificarTipoAtribuido(declaracao: Var | Const) {
        if (declaracao.tipo) {
            if (['vetor', 'qualquer[]', 'inteiro[]', 'texto[]'].includes(declaracao.tipo)) {
                if (declaracao.inicializador instanceof Vetor) {
                    this.verificarElementosVetor(declaracao, declaracao.inicializador as Vetor);
                } else if (declaracao.inicializador instanceof Chamada) {
                    // Chamadas de método/função podem retornar vetores.
                    // A validação detalhada é feita em tempo de execução.
                } else if (declaracao.inicializador instanceof Binario) {
                    // Expressões binárias podem produzir vetores em tempo de execução
                    // (ex: vetor1 + vetor2 concatena dois vetores), então não geramos erro
                } else if (declaracao.inicializador instanceof Literal) {
                    // Apenas literais são certamente não-vetores. Variáveis, acessos a
                    // propriedades (ex.: `objeto.lista`), índices etc. podem conter vetores.
                    this.erro(
                        declaracao.simbolo,
                        `Atribuição inválida para '${declaracao.simbolo.lexema}': é esperado um vetor de elementos.`
                    );
                }
            }
            if (declaracao.inicializador instanceof Literal) {
                const literal = declaracao.inicializador as Literal;
                const tipoLiteral = this.tipoParaVerificacao(literal.tipo);
                if (declaracao.tipo === 'texto' && tipoLiteral !== 'texto') {
                    this.erro(
                        declaracao.simbolo,
                        `Atribuição inválida para '${declaracao.simbolo.lexema}': é esperado um valor do tipo texto. Atual: ${literal.tipo}.`
                    );
                }
                // Uma variável `caractere` aceita um caractere ou um texto de uma letra (issue #1537).
                if (
                    declaracao.tipo === 'caractere' &&
                    !(
                        literal.tipo === 'caractere' ||
                        (typeof literal.valor === 'string' && ehUmCaractere(literal.valor))
                    )
                ) {
                    this.erro(
                        declaracao.simbolo,
                        `Atribuição inválida para '${declaracao.simbolo.lexema}': é esperado um único caractere. Atual: ${literal.tipo}.`
                    );
                }
                if (
                    tiposNumericosPrimitivos.includes(declaracao.tipo) &&
                    !tiposNumericosPrimitivos.includes(literal.tipo)
                ) {
                    this.erro(
                        declaracao.simbolo,
                        `Atribuição inválida para '${declaracao.simbolo.lexema}': é esperado um valor do tipo número. Atual: ${literal.tipo}.`
                    );
                }
            }

            if (declaracao.inicializador instanceof Leia) {
                if (!['qualquer', 'texto'].includes(declaracao.tipo)) {
                    this.erro(
                        declaracao.simbolo,
                        `Atribuição inválida para '${declaracao.simbolo.lexema}', Função 'leia()' sempre retorna 'texto'.`
                    );
                }
            }
        }
    }

    visitarExpressaoTipoDe(expressao: TipoDe): Promise<any> {
        this.marcarVariaveisUsadasEmExpressao(expressao.valor);
        return this.verificarTipoDe(expressao.valor);
    }

    /**
     * Método recursivo para verificar o tipo de um construto, usado principalmente para validar
     * o uso de `tipoDe` e `falhar()`.
     * @param {ConstrutoInterface} valor O construto a ser avaliado.
     * @returns {Promise<any>} O tipo do construto, ou `Promise.resolve()` se o tipo não puder ser
     * determinado neste estágio da análise.
     */
    private verificarTipoDe(valor: ConstrutoInterface): Promise<any> {
        switch (valor.constructor) {
            case Agrupamento:
                const valorAgrupamento = valor as Agrupamento;
                return this.verificarTipoDe(valorAgrupamento.expressao);
            case Binario:
                const valorBinario = valor as Binario;
                this.verificarTipoDe(valorBinario.direita);
                this.verificarTipoDe(valorBinario.esquerda);
                break;
            case Variavel:
                const valorVariavel = valor as Variavel;
                return this.verificarVariavel(valorVariavel);
        }

        return Promise.resolve();
    }

    visitarExpressaoFalhar(expressao: Falhar): Promise<any> {
        this.marcarVariaveisUsadasEmExpressao(expressao.explicacao);
        return this.verificarFalhar(expressao.explicacao);
    }

    /**
     * Método recursivo para verificar se um construto passado para `falhar()` é válido, ou seja, se é
     * do tipo texto ou pode ser avaliado como texto.
     * @param {ConstrutoInterface} valor O construto a ser avaliado.
     * @returns {Promise<any>} O tipo do construto, ou `Promise.resolve()` se o tipo não puder ser
     * determinado neste estágio da análise.
     */
    private verificarFalhar(valor: ConstrutoInterface): Promise<any> {
        if (valor instanceof Binario) {
            this.verificarFalhar(valor.direita);
            this.verificarFalhar(valor.esquerda);
        }
        if (valor instanceof Agrupamento) {
            return this.verificarFalhar(valor.expressao);
        }
        if (valor instanceof Variavel) {
            return this.verificarVariavel(valor);
        }
        return Promise.resolve();
    }

    protected comparacaoArgumentosContraParametrosFuncao(
        simboloFuncao: SimboloInterface,
        parametros: ParametroInterface[],
        argumentos: ConstrutoInterface[]
    ) {
        // Funções importadas (ex.: `importar { f } de "./modulo"`) são declaradas
        // sem valor conhecido; não há parâmetros para comparar.
        if (!Array.isArray(parametros)) {
            return;
        }

        if (parametros.length !== argumentos.length) {
            this.erro(
                simboloFuncao,
                `Função '${simboloFuncao.lexema}' espera ${parametros.length} parâmetros. Atual: ${argumentos.length}.`
            );
        }

        for (let [indice, parametro] of parametros.entries()) {
            const argumento = argumentos[indice] as any;
            if (!argumento) continue;

            const tipoArgumento: string = argumento.tipo ?? 'qualquer';
            if (tipoArgumento === 'qualquer') continue;

            if (parametro.tipoDado === 'texto' && tipoArgumento !== 'texto') {
                this.erro(
                    simboloFuncao,
                    `O parâmetro '${parametro.nome.lexema}' da função '${simboloFuncao.lexema}' espera ${parametro.tipoDado}, mas recebeu ${tipoArgumento}.`,
                    'SEMANTICO_FUNCAO_PARAMETROS_INVALIDOS'
                );
            } else if (tiposNumericosPrimitivos.includes(parametro.tipoDado)) {
                // Delégua pode trabalhar com conversões implícitas entre tipos numéricos.
                if (!tiposNumericosPrimitivos.includes(tipoArgumento)) {
                    this.erro(
                        simboloFuncao,
                        `O parâmetro '${parametro.nome.lexema}' da função '${simboloFuncao.lexema}' espera ${parametro.tipoDado}, mas recebeu ${tipoArgumento}.`,
                        'SEMANTICO_FUNCAO_PARAMETROS_INVALIDOS'
                    );
                }
            }
        }
    }

    visitarChamadaPorArgumentoReferenciaFuncao(
        argumentoReferenciaFuncao: ArgumentoReferenciaFuncao,
        argumentos: ConstrutoInterface[]
    ) {
        const variavelCorrespondente: FuncaoConstruto = this.gerenciadorEscopos.buscar(
            argumentoReferenciaFuncao.simboloFuncao.lexema
        )?.valor;

        if (!variavelCorrespondente) {
            return;
        }

        this.comparacaoArgumentosContraParametrosFuncao(
            argumentoReferenciaFuncao.simboloFuncao,
            variavelCorrespondente.parametros,
            argumentos
        );
    }

    visitarChamadaPorReferenciaFuncao(referenciaFuncao: ReferenciaFuncao, argumentos: ConstrutoInterface[]) {
        const funcaoCorrespondente: FuncaoHipoteticaInterface =
            this.funcoes[referenciaFuncao.simboloFuncao.lexema];
        if (!funcaoCorrespondente) {
            return;
        }

        this.comparacaoArgumentosContraParametrosFuncao(
            referenciaFuncao.simboloFuncao,
            funcaoCorrespondente.valor?.parametros,
            argumentos
        );
    }

    visitarChamadaPorVariavel(entidadeChamadaVariavel: Variavel, argumentos: ConstrutoInterface[]) {
        const variavel = entidadeChamadaVariavel as Variavel;
        const nomeFuncao = variavel.simbolo.lexema;

        if (this.funcoesImportadasDeTestes.has(nomeFuncao)) {
            return Promise.resolve();
        }

        const funcoesNativas = [
            'aleatorio',
            'aleatorioEntre',
            'algum',
            'arredondar',
            'clonar',
            'encontrar',
            'encontrarIndice',
            'encontrarUltimo',
            'encontrarUltimoIndice',
            'escreva',
            'filtrarPor',
            'incluido',
            'inteiro',
            'intervalo',
            'leia',
            'longo',
            'mapear',
            'maximo',
            'minimo',
            'numero',
            'número',
            'ordenar',
            'paraCada',
            'primeiroEmCondicao',
            'real',
            'reduzir',
            'somar',
            'tamanho',
            'texto',
            'tipo',
            'todos',
            'todosEmCondicao',
            'tupla',
            'vetor',
        ];
        const pareceSerClasse = nomeFuncao[0] === nomeFuncao[0].toUpperCase();

        if (funcoesNativas.includes(nomeFuncao) || pareceSerClasse) {
            return Promise.resolve();
        }

        const funcaoChamada =
            this.gerenciadorEscopos.buscar(nomeFuncao) || this.funcoes[nomeFuncao];

        if (!funcaoChamada) {
            this.erro(
                entidadeChamadaVariavel.simbolo,
                `Chamada da função '${nomeFuncao}' não existe.`
            );
            return Promise.resolve();
        }

        this.gerenciadorEscopos.marcarComoUsada(nomeFuncao);

        const funcao = funcaoChamada.valor as FuncaoConstruto | undefined;
        this.comparacaoArgumentosContraParametrosFuncao(
            entidadeChamadaVariavel.simbolo,
            funcao?.parametros,
            argumentos
        );
    }

    /**
     * Nomes de métodos declarados em extensões no código analisado.
     */
    protected metodosDeclaradosEmExtensoes: Set<string> = new Set<string>();

    /**
     * Avisa quando um método inexistente é chamado diretamente sobre um literal de
     * texto ou de vetor (ex.: `"abc".metodoInexistente()`). Nesses casos o tipo do
     * objeto é conhecido, e a chamada falharia em tempo de execução.
     * @param acesso O acesso ao método.
     */
    protected verificarPrimitivaSobreLiteral(acesso: AcessoMetodoOuPropriedade): void {
        let primitivas: { [nome: string]: any } | undefined;
        let nomeTipo: string = '';
        if (acesso.objeto instanceof Literal && typeof acesso.objeto.valor === 'string') {
            primitivas = primitivasTexto;
            nomeTipo = 'texto';
        } else if (acesso.objeto instanceof Vetor) {
            primitivas = primitivasVetor;
            nomeTipo = 'vetor';
        }

        if (!primitivas) {
            return;
        }

        const nomeMetodo = acesso.simbolo.lexema;
        if (nomeMetodo in primitivas || this.metodosDeclaradosEmExtensoes.has(nomeMetodo)) {
            return;
        }

        this.aviso(
            acesso.simbolo,
            `Método de primitiva '${nomeMetodo}' não existe para o tipo ${nomeTipo}.`
        );
    }

    async visitarExpressaoDeChamada(expressao: Chamada) {
        for (const argumento of expressao.argumentos) {
            this.marcarVariaveisUsadasEmExpressao(argumento);
        }

        switch (expressao.entidadeChamada.constructor) {
            case AcessoMetodo:
                // Marca o objeto como usado quando seus métodos são chamados (ex: thor.corre())
                const entidadeChamadaAcessoMetodo = expressao.entidadeChamada as AcessoMetodo;
                this.marcarVariaveisUsadasEmExpressao(entidadeChamadaAcessoMetodo.objeto);
                break;
            case AcessoMetodoOuPropriedade:
                // Marca o objeto como usado quando seus métodos/propriedades são acessados (ex: thor.corre())
                // e verifica acesso a membros privados/protegidos
                const entidadeChamadaAcessoMetodoOuPropriedade =
                    expressao.entidadeChamada as AcessoMetodoOuPropriedade;
                this.marcarVariaveisUsadasEmExpressao(
                    entidadeChamadaAcessoMetodoOuPropriedade.objeto
                );
                this.verificarPrimitivaSobreLiteral(entidadeChamadaAcessoMetodoOuPropriedade);
                await expressao.entidadeChamada.aceitar(this);
                break;
            case ArgumentoReferenciaFuncao:
                const entidadeChamadaArgumentoReferenciaFuncao =
                    expressao.entidadeChamada as ArgumentoReferenciaFuncao;
                this.visitarChamadaPorArgumentoReferenciaFuncao(
                    entidadeChamadaArgumentoReferenciaFuncao,
                    expressao.argumentos
                );
                break;
            case ReferenciaFuncao:
                const entidadeChamadaReferenciaFuncao =
                    expressao.entidadeChamada as ReferenciaFuncao;
                this.visitarChamadaPorReferenciaFuncao(
                    entidadeChamadaReferenciaFuncao,
                    expressao.argumentos
                );
                break;
            case Variavel:
                const entidadeChamadaVariavel = expressao.entidadeChamada as Variavel;
                this.visitarChamadaPorVariavel(entidadeChamadaVariavel, expressao.argumentos);
                break;
        }

        return Promise.resolve();
    }

    /**
     * Atribuição múltipla (`a, b = 10, 20`): cada par de alvo e valor passa
     * pelas mesmas verificações de uma atribuição simples, como constantes e
     * tipos (issue #1508).
     * @param {AtribuicaoMultipla} expressao A atribuição múltipla.
     */
    override async visitarExpressaoAtribuicaoMultipla(expressao: AtribuicaoMultipla): Promise<void> {
        for (const [indice, alvo] of expressao.alvos.entries()) {
            await this.visitarExpressaoDeAtribuicao(
                new Atribuir(expressao.hashArquivo, alvo, expressao.valores[indice])
            );
        }
    }

    visitarExpressaoDeAtribuicao(expressao: Atribuir): Promise<any> {
        let simboloAlvo: SimboloInterface;

        switch (expressao.alvo.constructor) {
            case Variavel:
                const alvoVariavel = expressao.alvo as Variavel;
                simboloAlvo = alvoVariavel.simbolo;
                break;
            default:
                return Promise.resolve();
        }

        const variavel = this.gerenciadorEscopos.buscar(simboloAlvo.lexema);

        if (!variavel) {
            this.erro(
                simboloAlvo,
                `Variável '${simboloAlvo.lexema}' ainda não foi declarada até este ponto.`
            );
            return Promise.resolve();
        }

        if (variavel.imutavel) {
            this.erro(simboloAlvo, `Constante '${simboloAlvo.lexema}' não pode ser modificada.`);
            return Promise.resolve();
        }

        // Marca como inicializada após atribuição
        this.gerenciadorEscopos.marcarComoInicializada(simboloAlvo.lexema, expressao.valor);

        // Marca variáveis usadas no valor atribuído (ex: idade = ano - inteiro(leia(...))).
        this.marcarVariaveisUsadasEmExpressao(expressao.valor);

        // Atualiza tipo se a variável não foi tipada explicitamente
        if (variavel.tipo === 'qualquer') {
            const tipoInferido = this.obterTipoExpressao(expressao.valor);
            if (tipoInferido && tipoInferido !== 'qualquer') {
                variavel.tipo = tipoInferido;
            }
        }

        // TODO: Readaptar para trabalhar com `expressao.alvo` sendo um construto.
        switch (expressao.alvo.constructor) {
            case Variavel:
                const alvoVariavel = expressao.alvo as Variavel;
                simboloAlvo = alvoVariavel.simbolo;
                break;
            default:
                // throw new Error(`Implementar atribuição para ${expressao.alvo.constructor}.`);
                return Promise.resolve();
        }

        let valor = this.gerenciadorEscopos.buscar(simboloAlvo.lexema);
        if (!valor) {
            this.erro(
                simboloAlvo,
                `Variável ${simboloAlvo.lexema} ainda não foi declarada até este ponto.`
            );
            return Promise.resolve();
        }

        if (valor.tipo) {
            if (expressao.valor instanceof Literal && valor.tipo.includes('[]')) {
                this.erro(
                    simboloAlvo,
                    `Atribuição inválida, esperado tipo '${valor.tipo}' na atribuição.`
                );
                return Promise.resolve();
            }
            if (expressao.valor instanceof Vetor && !valor.tipo.includes('[]')) {
                this.erro(
                    simboloAlvo,
                    `Atribuição inválida, esperado tipo '${valor.tipo}' na atribuição.`
                );
                return Promise.resolve();
            }

            if (expressao.valor instanceof Literal) {
                let valorLiteral = typeof (expressao.valor as Literal).valor;
                if (!['qualquer'].includes(valor.tipo)) {
                    if (valorLiteral === 'string') {
                        if (this.tipoParaVerificacao(valor.tipo) != 'texto') {
                            this.erro(simboloAlvo, `Esperado tipo '${valor.tipo}' na atribuição.`);
                            return Promise.resolve();
                        }
                    }
                    if (valorLiteral === 'number') {
                        if (!tiposNumericosPrimitivos.includes(valor.tipo)) {
                            this.erro(simboloAlvo, `Esperado tipo '${valor.tipo}' na atribuição.`);
                            return Promise.resolve();
                        }
                    }
                }
            }
            if (expressao.valor instanceof Vetor) {
                let valoresSemSeparador = (expressao.valor as Vetor).elementos;
                if (!['qualquer[]'].includes(valor.tipo)) {
                    if (valor.tipo === 'texto[]') {
                        if (!valoresSemSeparador.every((v) => typeof v.valor === 'string')) {
                            this.erro(simboloAlvo, `Esperado tipo '${valor.tipo}' na atribuição.`);
                            return Promise.resolve();
                        }
                    }
                    if (['inteiro[]', 'numero[]'].includes(valor.tipo)) {
                        if (!valoresSemSeparador.every((v) => typeof v.valor === 'number')) {
                            this.erro(simboloAlvo, `Esperado tipo '${valor.tipo}' na atribuição.`);
                            return Promise.resolve();
                        }
                    }
                }
            }
        }

        return Promise.resolve();
    }

    async visitarDeclaracaoDeExpressao(declaracao: Expressao): Promise<any> {
        return await declaracao.expressao.aceitar(this);
    }

    override async visitarExpressaoBloco(declaracao: Bloco): Promise<any> {
        this.gerenciadorEscopos.empilharEscopo();

        try {
            for (const declaracaoBloco of declaracao.declaracoes) {
                await declaracaoBloco.aceitar(this);
            }
        } finally {
            this.gerenciadorEscopos.desempilharEscopo();
        }

        return Promise.resolve();
    }

    override visitarExpressaoAcessoIndiceVariavel(expressao: AcessoIndiceVariavel): Promise<any> {
        this.marcarVariaveisUsadasEmExpressao(expressao.entidadeChamada);
        this.marcarVariaveisUsadasEmExpressao(expressao.indice);
        return Promise.resolve();
    }

    /*
     * Construtos usados como instrução (por exemplo, `isto.nome = valor`, `contador++`
     * ou `objeto.metodo` sem chamada): as variáveis neles referenciadas contam como usadas.
     */

    override visitarExpressaoDefinirValor(expressao: DefinirValor): Promise<any> {
        this.marcarVariaveisUsadasEmExpressao(expressao);
        return Promise.resolve();
    }

    override visitarExpressaoUnaria(expressao: Unario): Promise<any> {
        this.marcarVariaveisUsadasEmExpressao(expressao);
        return Promise.resolve();
    }

    override visitarExpressaoBinaria(expressao: Binario): Promise<any> {
        this.marcarVariaveisUsadasEmExpressao(expressao);
        return Promise.resolve();
    }

    override visitarExpressaoLogica(expressao: Logico): Promise<any> {
        this.marcarVariaveisUsadasEmExpressao(expressao);
        return Promise.resolve();
    }

    override visitarExpressaoAgrupamento(expressao: Agrupamento): Promise<any> {
        this.marcarVariaveisUsadasEmExpressao(expressao);
        return Promise.resolve();
    }

    override visitarExpressaoVetor(expressao: Vetor): Promise<any> {
        this.marcarVariaveisUsadasEmExpressao(expressao);
        return Promise.resolve();
    }

    override visitarExpressaoDicionario(expressao: Dicionario): Promise<any> {
        this.marcarVariaveisUsadasEmExpressao(expressao);
        return Promise.resolve();
    }

    override visitarExpressaoAcessoMetodo(expressao: AcessoMetodo): Promise<any> {
        this.marcarVariaveisUsadasEmExpressao(expressao);
        return Promise.resolve();
    }

    override visitarExpressaoAcessoPropriedade(expressao: AcessoPropriedade): Promise<any> {
        this.marcarVariaveisUsadasEmExpressao(expressao);
        return Promise.resolve();
    }

    override visitarExpressaoAtribuicaoPorIndice(expressao: AtribuicaoPorIndice): Promise<any> {
        this.marcarVariaveisUsadasEmExpressao(expressao.objeto);
        this.marcarVariaveisUsadasEmExpressao(expressao.indice);
        this.marcarVariaveisUsadasEmExpressao(expressao.valor);
        return Promise.resolve();
    }

    visitarDeclaracaoAjuda(declaracao: Ajuda): Promise<any> {
        if (declaracao.elemento) {
            this.marcarVariaveisUsadasEmExpressao(declaracao.elemento);
        }

        return Promise.resolve();
    }

    visitarExpressaoAjuda(expressao: AjudaComoConstruto): Promise<any> {
        if (expressao.valor) {
            this.marcarVariaveisUsadasEmExpressao(expressao.valor);
        }

        return Promise.resolve();
    }

    override async visitarDeclaracaoEscolha(declaracao: Escolha) {
        const identificadorOuLiteral = declaracao.identificadorOuLiteral as ConstrutoInterface;
        const tipo = identificadorOuLiteral.tipo || 'qualquer';
        const tiposLiteraisCasos: string[] = [];

        this.marcarVariaveisUsadasEmExpressao(identificadorOuLiteral);

        for (let caminho of declaracao.caminhos) {
            for (const declaracao of caminho.declaracoes) {
                await declaracao.aceitar(this);
            }
            for (let condicao of caminho.condicoes) {
                switch (condicao.constructor) {
                    case Literal:
                        const condicaoLiteral = condicao as Literal;
                        const tiposNumericos = tiposNumericosPrimitivos;
                        const ambosSaoNumericos =
                            tiposNumericos.includes(condicaoLiteral.tipo) &&
                            tiposNumericos.includes(tipo);

                        if (
                            this.tipoParaVerificacao(condicaoLiteral.tipo) !==
                                this.tipoParaVerificacao(tipo) &&
                            !ambosSaoNumericos &&
                            tipo !== 'qualquer'
                        ) {
                            this.erro(
                                {
                                    lexema: condicaoLiteral.valor,
                                    tipo: condicaoLiteral.tipo,
                                    linha: condicaoLiteral.linha,
                                    hashArquivo: condicaoLiteral.hashArquivo,
                                } as SimboloInterface,
                                `'caso ${condicaoLiteral.valor}:' não é do mesmo tipo esperado em 'escolha' (esperado: ${tipo}, atual: ${condicaoLiteral.tipo}).`
                            );
                        }
                        tiposLiteraisCasos.push(condicaoLiteral.tipo);
                        break;
                    case Variavel:
                        const condicaoVariavel = condicao as Variavel;
                        this.verificarVariavel(condicaoVariavel);
                        const variavelHipotetica = this.gerenciadorEscopos.buscar(
                            condicaoVariavel.simbolo.lexema
                        );
                        if (variavelHipotetica && typeof variavelHipotetica.valor !== tipo) {
                            this.erro(
                                condicaoVariavel.simbolo,
                                `'caso ${condicaoVariavel.simbolo.lexema}:' não é do mesmo tipo esperado em 'escolha'`
                            );
                        }
                        break;
                }
            }
        }

        if (
            tipo === 'qualquer' &&
            tiposLiteraisCasos.length > 0 &&
            identificadorOuLiteral instanceof Variavel
        ) {
            const tiposUnicos = [...new Set(tiposLiteraisCasos)];
            if (tiposUnicos.length === 1) {
                const tipoInferido = tiposUnicos[0];
                const variavelEscopo = this.gerenciadorEscopos.buscar(
                    identificadorOuLiteral.simbolo.lexema
                );
                if (variavelEscopo) {
                    this.sugestao(
                        identificadorOuLiteral.simbolo,
                        `Um tipo melhor pode ser inferido para '${identificadorOuLiteral.simbolo.lexema}': '${tipoInferido}'`,
                        [
                            {
                                titulo: `Alterar tipo de '${identificadorOuLiteral.simbolo.lexema}' para '${tipoInferido}'`,
                                textoOriginal: 'qualquer',
                                textoSubstituto: tipoInferido,
                                linha: variavelEscopo.linha,
                                colunaInicio: 0,
                                colunaFim: 0,
                            },
                        ]
                    );
                }
            }
        }

        if (declaracao.caminhoPadrao) {
            for (const decl of declaracao.caminhoPadrao.declaracoes) {
                await decl.aceitar(this);
            }
        }

        return Promise.resolve();
    }

    override async visitarDeclaracaoEnquanto(declaracao: Enquanto) {
        // Marca variáveis usadas na condição.
        this.marcarVariaveisUsadasEmExpressao(declaracao.condicao);

        // Verifica a condição (incluindo validações de tipo para operadores lógicos).
        await this.verificarCondicao(declaracao.condicao);

        // Visita corpo para que usos/atribuições dentro do laço sejam analisados.
        for (const declaracaoCorpo of declaracao.corpo.declaracoes) {
            await declaracaoCorpo.aceitar(this);
        }

        return Promise.resolve();
    }

    override async visitarDeclaracaoFazer(declaracao: Fazer) {
        // Visita corpo para que usos/atribuições dentro do bloco sejam analisados.
        for (const declaracaoCorpo of declaracao.caminhoFazer.declaracoes) {
            await declaracaoCorpo.aceitar(this);
        }

        // Marca variáveis usadas na condição
        this.marcarVariaveisUsadasEmExpressao(declaracao.condicaoEnquanto);
        // Verifica a condição
        return this.verificarCondicao(declaracao.condicaoEnquanto);
    }

    override async visitarDeclaracaoPara(declaracao: Para): Promise<any> {
        this.gerenciadorEscopos.empilharEscopo();

        try {
            if (Array.isArray(declaracao.inicializador)) {
                for (const inicializador of declaracao.inicializador) {
                    await inicializador.aceitar(this);
                }
            } else if (declaracao.inicializador) {
                await declaracao.inicializador.aceitar(this);
            }

            // O laço precisa visitar condição/incremento/corpo para registrar usos de variáveis.
            if (declaracao.condicao) {
                this.marcarVariaveisUsadasEmExpressao(declaracao.condicao);
                await this.verificarCondicao(declaracao.condicao, 'para');
            }

            if (declaracao.incrementar) {
                this.marcarVariaveisUsadasEmExpressao(declaracao.incrementar);
                this.verificarExpressao(declaracao.incrementar);
            }

            for (const declaracaoCorpo of declaracao.corpo.declaracoes) {
                await declaracaoCorpo.aceitar(this);
            }
        } finally {
            this.gerenciadorEscopos.desempilharEscopo();
        }

        return Promise.resolve();
    }

    override async visitarDeclaracaoParaCada(declaracao: ParaCada) {
        this.marcarVariaveisUsadasEmExpressao(declaracao.vetorOuDicionario);

        this.gerenciadorEscopos.empilharEscopo();

        try {
            if (declaracao.variavelIteracao instanceof Variavel) {
                const nome = declaracao.variavelIteracao.simbolo.lexema;
                this.gerenciadorEscopos.declarar(nome, {
                    nome,
                    tipo: 'qualquer',
                    imutavel: false,
                    valor: null,
                    inicializada: true,
                    usada: false,
                    hashArquivo: declaracao.hashArquivo,
                    linha: declaracao.linha,
                });
            } else if (declaracao.variavelIteracao instanceof Dupla) {
                const dupla = declaracao.variavelIteracao;
                for (const parte of [dupla.primeiro, dupla.segundo]) {
                    if (parte instanceof Variavel) {
                        const nome = parte.simbolo.lexema;
                        this.gerenciadorEscopos.declarar(nome, {
                            nome,
                            tipo: 'qualquer',
                            imutavel: false,
                            valor: null,
                            inicializada: true,
                            usada: false,
                            hashArquivo: declaracao.hashArquivo,
                            linha: declaracao.linha,
                        });
                    }
                }
            }

            if (declaracao.corpo) {
                await declaracao.corpo.aceitar(this);
            }
        } finally {
            this.gerenciadorEscopos.desempilharEscopo();
        }

        return Promise.resolve();
    }

    /**
     * Quantidade de corpos de `tente` (com `pegue`) em análise no momento.
     */
    protected profundidadeTenteComPegue: number = 0;

    /**
     * Analisa todos os caminhos de `tente`: o corpo, cada `pegue` (com seu
     * parâmetro declarado em escopo próprio e seu tipo de exceção marcado como
     * usado), `senao` e `finalmente`.
     */
    override async visitarDeclaracaoTente(declaracao: Tente): Promise<any> {
        const possuiPegue = (declaracao.caminhoPegue || []).length > 0;
        if (possuiPegue) this.profundidadeTenteComPegue++;
        try {
            await this.analisarDeclaracoesEmEscopo(declaracao.caminhoTente);
        } finally {
            if (possuiPegue) this.profundidadeTenteComPegue--;
        }

        for (const blocoPegue of declaracao.caminhoPegue || []) {
            if (blocoPegue.tipoExcecao) {
                this.gerenciadorEscopos.marcarComoUsada(blocoPegue.tipoExcecao.lexema);
            }

            await this.analisarDeclaracoesEmEscopo(blocoPegue.corpo, () => {
                if (blocoPegue.parametro) {
                    this.gerenciadorEscopos.declarar(blocoPegue.parametro.lexema, {
                        nome: blocoPegue.parametro.lexema,
                        tipo: blocoPegue.tipoExcecao?.lexema ?? 'qualquer',
                        imutavel: false,
                        valor: undefined,
                        inicializada: true,
                        usada: true,
                        hashArquivo: blocoPegue.parametro.hashArquivo,
                        linha: blocoPegue.parametro.linha,
                    });
                }
            });
        }

        await this.analisarDeclaracoesEmEscopo(declaracao.caminhoSenao);
        await this.analisarDeclaracoesEmEscopo(declaracao.caminhoFinalmente);

        return Promise.resolve();
    }

    private async analisarDeclaracoesEmEscopo(
        declaracoes: Declaracao[] | undefined,
        prepararEscopo?: () => void
    ): Promise<void> {
        if (!declaracoes || declaracoes.length === 0) {
            return;
        }

        this.gerenciadorEscopos.empilharEscopo();
        try {
            prepararEscopo?.();
            for (const declaracao of declaracoes) {
                await declaracao.aceitar(this);
            }
        } finally {
            this.gerenciadorEscopos.desempilharEscopo();
        }
    }

    override async visitarDeclaracaoSe(declaracao: Se) {
        // Marca variáveis usadas na condição
        this.marcarVariaveisUsadasEmExpressao(declaracao.condicao);
        // Verifica a condição (incluindo validação de tipos para operadores lógicos)
        await this.verificarCondicao(declaracao.condicao, 'se');

        if (declaracao.caminhoEntao) {
            await declaracao.caminhoEntao.aceitar(this);
        }

        if (declaracao.caminhosSeSenao && declaracao.caminhosSeSenao.length > 0) {
            for (const caminhoSeSenao of declaracao.caminhosSeSenao) {
                this.marcarVariaveisUsadasEmExpressao(caminhoSeSenao.condicao);
                await this.verificarCondicao(caminhoSeSenao.condicao, 'se');
                await caminhoSeSenao.caminho.aceitar(this);
            }
        }

        if (declaracao.caminhoSenao) {
            await declaracao.caminhoSenao.aceitar(this);
        }

        return Promise.resolve();
    }

    /**
     * Verifica uma expressão recursivamente, incluindo operações binárias
     */
    private verificarExpressao(expressao: ConstrutoInterface): void {
        if (expressao instanceof Agrupamento) {
            this.verificarExpressao(expressao.expressao);
            return;
        }

        if (expressao instanceof Binario) {
            this.verificarBinario(expressao);
            return;
        }

        if (expressao instanceof Logico) {
            this.verificarLogico(expressao);
            return;
        }

        if (expressao instanceof Chamada) {
            this.verificarChamada(expressao);
            return;
        }
    }

    private verificarCondicao(
        condicao: ConstrutoInterface,
        rotulo: string = 'enquanto'
    ): Promise<void> {
        if (condicao instanceof Agrupamento) {
            return this.verificarCondicao(condicao.expressao, rotulo);
        }

        if (condicao instanceof Variavel) {
            return this.verificarVariavelBinaria(condicao, rotulo);
        }

        if (condicao instanceof Binario) {
            return this.verificarBinario(condicao);
        }

        if (condicao instanceof Logico) {
            return this.verificarLogico(condicao);
        }

        if (condicao instanceof Chamada) {
            return this.verificarChamada(condicao);
        }

        return Promise.resolve();
    }

    private verificarVariavelBinaria(
        variavel: Variavel,
        rotulo: string = 'enquanto'
    ): Promise<void> {
        this.verificarVariavel(variavel);
        const variavelHipotetica = this.gerenciadorEscopos.buscar(variavel.simbolo.lexema);
        // 'qualquer' é tipo indeterminado em análise: o valor pode ser lógico.
        // 'logico' é outra grafia de 'lógico'.
        if (
            variavelHipotetica &&
            !['lógico', 'logico', 'qualquer'].includes(variavelHipotetica.tipo) &&
            !(variavelHipotetica.valor instanceof Binario) &&
            typeof variavelHipotetica.valor !== 'boolean'
        ) {
            this.erro(variavel.simbolo, `Esperado tipo 'lógico' na condição do '${rotulo}'.`);
        }
        return Promise.resolve();
    }

    private verificarVariavel(variavel: Variavel): Promise<void> {
        const variavelEscopo = this.gerenciadorEscopos.buscar(variavel.simbolo.lexema);

        if (!variavelEscopo) {
            if (this.funcoes[variavel.simbolo.lexema]) {
                return Promise.resolve();
            }
            this.erro(
                variavel.simbolo,
                `Variável '${variavel.simbolo.lexema}' ainda não foi declarada até este ponto.`
            );
            return Promise.resolve();
        }

        // Marca como usada
        this.gerenciadorEscopos.marcarComoUsada(variavel.simbolo.lexema);

        // Verifica se foi inicializada
        if (!variavelEscopo.inicializada) {
            this.aviso(
                variavel.simbolo,
                `Variável '${variavel.simbolo.lexema}' pode não ter sido inicializada antes do uso.`
            );
        }

        return Promise.resolve();
    }

    private verificarBinario(binario: Binario): Promise<void> {
        this.verificarExistenciaConstruto(binario.direita);
        this.verificarExistenciaConstruto(binario.esquerda);
        this.verificarOperadorBinario(binario);
        return Promise.resolve();
    }

    private verificarOperadorBinario(binario: Binario): void {
        if (binario.esquerda instanceof Binario) {
            this.verificarOperadorBinario(binario.esquerda);
        }

        if (binario.direita instanceof Binario) {
            this.verificarOperadorBinario(binario.direita);
        }

        const operadoresMatematicos = ['ADICAO', 'SUBTRACAO', 'MULTIPLICACAO', 'DIVISAO', 'MODULO'];
        const operadoresComparacao = [
            'MAIOR',
            'MAIOR_IGUAL',
            'MENOR',
            'MENOR_IGUAL',
            'IGUAL',
            'DIFERENTE',
        ];

        if (operadoresMatematicos.includes(binario.operador.tipo)) {
            this.verificarTiposOperandos(binario);
        }

        if (operadoresComparacao.includes(binario.operador.tipo)) {
            this.verificarTiposComparacao(binario);
        }

        if (binario.operador.tipo === 'DIVISAO') {
            this.verificarDivisaoPorZero(binario);
        }
    }

    /**
     * Verifica se os tipos dos operandos são compatíveis
     */
    private verificarTiposOperandos(binario: Binario): void {
        const tipoEsquerda = this.obterTipoExpressao(binario.esquerda);
        const tipoDireita = this.obterTipoExpressao(binario.direita);
        const tiposNumericos = tiposNumericosPrimitivos;

        // Verifica se algum operando é do tipo texto em operação aritmética
        if (tipoEsquerda === 'texto' || tipoDireita === 'texto') {
            // Verifica se é uma operação que precisa de números (não concatenação)
            const operadoresAritmeticos = ['SUBTRACAO', 'MULTIPLICACAO', 'DIVISAO', 'MODULO'];

            if (operadoresAritmeticos.includes(binario.operador.tipo)) {
                const ladoProblematico = tipoEsquerda === 'texto' ? 'esquerdo' : 'direito';
                const expressaoProblematica =
                    tipoEsquerda === 'texto' ? binario.esquerda : binario.direita;

                // Verifica se a expressão problemática é um Leia ou uma variável inicializada com Leia
                let mensagemAdicional = '';
                if (expressaoProblematica instanceof Leia) {
                    mensagemAdicional =
                        " Função 'leia()' retorna texto. Use 'inteiro(leia(...))' ou 'real(leia(...))' para converter.";
                } else if (expressaoProblematica instanceof Variavel) {
                    const variavel = this.gerenciadorEscopos.buscar(
                        (expressaoProblematica as Variavel).simbolo.lexema
                    );
                    if (variavel && variavel.valor instanceof Leia) {
                        mensagemAdicional =
                            " A variável foi inicializada com 'leia()' que retorna texto. Use 'inteiro(leia(...))' ou 'real(leia(...))' para converter.";
                    } else {
                        mensagemAdicional =
                            " Use 'inteiro(...)' ou 'real(...)' para converter texto em número.";
                    }
                }

                this.erro(
                    binario.operador,
                    `Operação aritmética com tipo incompatível: operando ${ladoProblematico} é do tipo 'texto', mas a operação requer número.${mensagemAdicional}`
                );
                return;
            }
        }

        // 'qualquer' indica tipo não determinado em análise: não há como afirmar
        // que os tipos são diferentes.
        if (
            tipoEsquerda &&
            tipoDireita &&
            tipoEsquerda !== tipoDireita &&
            tipoEsquerda !== 'qualquer' &&
            tipoDireita !== 'qualquer'
        ) {
            // Verificar se são tipos numéricos compatíveis
            const ambosNumericos =
                tiposNumericos.includes(tipoEsquerda) && tiposNumericos.includes(tipoDireita);

            if (!ambosNumericos) {
                this.aviso(
                    binario.operador,
                    `Operação entre tipos diferentes: tipo esquerdo '${tipoEsquerda}' e tipo direito '${tipoDireita}'. O resultado será resolvido implicitamente.`
                );
            }
        }
    }

    /**
     * Verifica se os tipos dos operandos em uma comparação são compatíveis
     */
    private verificarTiposComparacao(binario: Binario): void {
        const tipoEsquerda = this.obterTipoExpressao(binario.esquerda);
        const tipoDireita = this.obterTipoExpressao(binario.direita);
        const tiposNumericos = tiposNumericosPrimitivos;

        if (!tipoEsquerda || !tipoDireita) {
            return;
        }

        if (
            (tipoEsquerda === 'texto' && tiposNumericos.includes(tipoDireita)) ||
            (tiposNumericos.includes(tipoEsquerda) && tipoDireita === 'texto')
        ) {
            this.aviso(
                binario.operador,
                `Esta comparação ocorre entre tipos ${tipoEsquerda} e ${tipoDireita}, e o resultado pode não ser o desejado.`
            );
        }
    }

    /**
     * Verifica divisão por zero recursivamente
     */
    private verificarDivisaoPorZero(binario: Binario): void {
        const valorDireita = this.avaliarExpressaoConstante(binario.direita);

        // Dentro de `tente` com `pegue`, a exceção de divisão por zero é tratada.
        if (valorDireita === 0 && this.profundidadeTenteComPegue === 0) {
            this.erro(binario.operador, `Divisão por zero.`);
        }
    }

    /**
     * Tenta avaliar uma expressão em tempo de compilação para detectar valores constantes
     * Retorna o valor se puder ser determinado, ou null caso contrário
     */
    private avaliarExpressaoConstante(expressao: ConstrutoInterface): any {
        if (expressao instanceof Literal) {
            return expressao.valor;
        }

        if (expressao instanceof Variavel) {
            const variavel = this.gerenciadorEscopos.buscar(expressao.simbolo.lexema);

            if (!variavel) {
                return null;
            }

            if (variavel.imutavel && variavel.inicializada) {
                return variavel.valor;
            }

            if (variavel.inicializada && variavel.valor !== undefined) {
                return variavel.valor;
            }

            return null;
        }

        if (expressao instanceof Binario) {
            const esquerda = this.avaliarExpressaoConstante(expressao.esquerda);
            const direita = this.avaliarExpressaoConstante(expressao.direita);

            if (esquerda !== null && direita !== null) {
                return this.calcularOperacaoBinaria(expressao.operador.tipo, esquerda, direita);
            }
        }

        if (expressao instanceof Agrupamento) {
            return this.avaliarExpressaoConstante(expressao.expressao);
        }

        return null;
    }

    /**
     * Calcula o resultado de uma operação binária em tempo de compilação
     */
    private calcularOperacaoBinaria(operador: string, esquerda: any, direita: any): any {
        try {
            switch (operador) {
                case 'ADICAO':
                    return esquerda + direita;
                case 'SUBTRACAO':
                    return esquerda - direita;
                case 'MULTIPLICACAO':
                    return esquerda * direita;
                case 'DIVISAO':
                    return esquerda / direita;
                case 'MODULO':
                    return esquerda % direita;
                case 'MAIOR':
                    return esquerda > direita;
                case 'MAIOR_IGUAL':
                    return esquerda >= direita;
                case 'MENOR':
                    return esquerda < direita;
                case 'MENOR_IGUAL':
                    return esquerda <= direita;
                case 'IGUAL':
                    return esquerda === direita;
                case 'DIFERENTE':
                    return esquerda !== direita;
                default:
                    return null;
            }
        } catch (e) {
            return null;
        }
    }

    private verificarExistenciaConstruto(construto: ConstrutoInterface): void {
        if (construto instanceof Variavel) {
            if (!this.gerenciadorEscopos.buscar(construto.simbolo.lexema)) {
                this.erro(
                    construto.simbolo,
                    `Variável ${construto.simbolo.lexema} ainda não foi declarada até este ponto.`
                );
                return;
            }

            this.gerenciadorEscopos.marcarComoUsada(construto.simbolo.lexema);
            return;
        }

        if (construto instanceof Binario) {
            this.verificarBinario(construto);
        }
    }

    private verificarLogico(logico: Logico): Promise<void> {
        this.verificarLadoLogico(logico.direita);
        this.verificarLadoLogico(logico.esquerda);
        return Promise.resolve();
    }

    private async verificarChamada(chamada: Chamada): Promise<void> {
        switch (chamada.entidadeChamada.constructor) {
            case AcessoMetodoOuPropriedade:
                await chamada.entidadeChamada.aceitar(this);
                break;
            case Variavel:
                let entidadeChamadaVariavel = chamada.entidadeChamada as Variavel;
                const nomeFuncao = entidadeChamadaVariavel.simbolo.lexema;

                // Lista de funções embutidas que não precisam ser declaradas
                const funcoesEmbutidas = [
                    'aleatorio',
                    'aleatorioEntre',
                    'algum',
                    'arredondar',
                    'clonar',
                    'encontrar',
                    'encontrarIndice',
                    'encontrarUltimo',
                    'encontrarUltimoIndice',
                    'escreva',
                    'filtrarPor',
                    'incluido',
                    'inteiro',
                    'intervalo',
                    'leia',
                    'longo',
                    'mapear',
                    'maximo',
                    'minimo',
                    'numero',
                    'número',
                    'ordenar',
                    'paraCada',
                    'primeiroEmCondicao',
                    'real',
                    'reduzir',
                    'somar',
                    'tamanho',
                    'texto',
                    'tipo',
                    'todos',
                    'todosEmCondicao',
                    'tupla',
                    'vetor',
                ];

                // Classes/construtores geralmente começam com letra maiúscula
                const pareceSerClasse = nomeFuncao[0] === nomeFuncao[0].toUpperCase();

                if (pareceSerClasse) {
                    this.gerenciadorEscopos.marcarComoUsada(nomeFuncao);
                    break;
                }

                // Só verifica se a função existe se não for embutidas e não parecer ser classe
                if (
                    !funcoesEmbutidas.includes(nomeFuncao) &&
                    !this.funcoes[nomeFuncao] &&
                    !this.gerenciadorEscopos.buscar(nomeFuncao)
                ) {
                    this.erro(
                        entidadeChamadaVariavel.simbolo,
                        `Chamada da função '${nomeFuncao}' não existe.`
                    );
                }
                break;
        }

        return Promise.resolve();
    }

    private verificarLadoLogico(lado: ConstrutoInterface): void {
        if (lado instanceof Variavel) {
            const variavel = lado as Variavel;
            const variavelEscopo = this.gerenciadorEscopos.buscar(variavel.simbolo.lexema);

            if (variavelEscopo) {
                // Verifica se a variável tem um tipo definido
                if (
                    variavelEscopo.tipo &&
                    variavelEscopo.tipo !== 'lógico' &&
                    variavelEscopo.tipo !== 'qualquer'
                ) {
                    // Se a variável foi inicializada com um binário que resulta em 'lógico',
                    // consideramos que o lado é válido (caso como: var x = 5 > 2; enquanto (x) {...}).
                    if (
                        variavelEscopo.valor instanceof Binario &&
                        this.inferirTipoBinario(variavelEscopo.valor) === 'lógico'
                    ) {
                        return;
                    }

                    this.erro(
                        variavel.simbolo,
                        `Operador lógico requer operandos do tipo 'lógico', mas recebeu '${variavelEscopo.tipo}'.`
                    );
                }
            }
        }

        if (lado instanceof Logico) {
            this.verificarLogico(lado);
        }
    }

    /**
     * Verifica interpolações de texto e marca variáveis como usadas,
     * compreendendo cada expressão interpolada com MicroLexador e MicroAvaliadorSintatico.
     */
    protected verificarInterpolacaoTexto(texto: string, literal: Literal): void {
        const regexInterpolacao = /\$\{(.*?)\}/g;
        let match;

        while ((match = regexInterpolacao.exec(texto)) !== null) {
            const expressaoInterpolacao = match[1].trim();
            try {
                const retornoMicroLexador = this.microLexador.mapear(expressaoInterpolacao);
                const retornoMicro = this.microAvaliadorSintatico.analisar(
                    retornoMicroLexador,
                    literal.linha
                );
                for (const construto of retornoMicro.declaracoes) {
                    this.marcarVariaveisUsadasEmExpressao(construto as unknown as ConstrutoInterface);
                }
            } catch (_) {
                // Erros de sintaxe na interpolação são tratados em tempo de execução
            }
        }
    }

    override async visitarDeclaracaoEscreva(declaracao: Escreva): Promise<any> {
        if (declaracao.argumentos.length === 0) {
            const { linha, hashArquivo } = declaracao;
            const simbolo: SimboloInterface<''> = {
                literal: '',
                tipo: '',
                lexema: 'escreva',
                linha,
                hashArquivo,
            };
            this.erro(simbolo, `É preciso ter um ou mais parametros para 'escreva(...)'`);
            return Promise.resolve();
        }

        for (const argumento of declaracao.argumentos) {
            this.marcarVariaveisUsadasEmExpressao(argumento);

            if (argumento instanceof Literal && argumento.tipo === 'texto') {
                this.verificarInterpolacaoTexto(String(argumento.valor), argumento);
            }

            if (argumento instanceof Variavel) {
                const possivelVariavel = this.gerenciadorEscopos.buscar(argumento.simbolo.lexema);
                const possivelFuncao = this.funcoes[argumento.simbolo.lexema];

                if (!possivelVariavel && !possivelFuncao) {
                    this.erro(
                        argumento.simbolo,
                        `Variável ou função '${argumento.simbolo.lexema}' não existe.`
                    );
                    continue;
                }

                if (possivelVariavel && !possivelVariavel.inicializada) {
                    this.aviso(
                        argumento.simbolo,
                        `Variável '${argumento.simbolo.lexema}' não foi inicializada.`
                    );
                }
            } else if (!(argumento instanceof Literal)) {
                // Para expressões complexas (ex: AcessoMetodoOuPropriedade), delega ao visitante
                await argumento.aceitar(this);
            }
        }

        return Promise.resolve();
    }

    override visitarDeclaracaoConst(declaracao: Const): Promise<any> {
        this.verificarTipoAtribuido(declaracao);

        if (declaracao.tipoExplicito && declaracao.tipo) {
            this.marcarTipoComoUsado(declaracao.tipo);
        }

        if (declaracao.inicializador) {
            this.marcarVariaveisUsadasEmExpressao(declaracao.inicializador);
            // Verifica operações binárias no inicializador
            this.verificarExpressao(declaracao.inicializador);
        }

        const constanteCorrespondente = this.gerenciadorEscopos.buscarNoEscopoAtual(
            declaracao.simbolo.lexema
        );

        if (constanteCorrespondente) {
            this.erro(declaracao.simbolo, 'Declaração de constante já feita.');
            return Promise.resolve();
        }

        this.gerenciadorEscopos.declarar(declaracao.simbolo.lexema, {
            nome: declaracao.simbolo.lexema,
            tipo: declaracao.tipo || 'qualquer',
            imutavel: true,
            valor: declaracao.inicializador?.valor,
            inicializada: true,
            usada: false,
            hashArquivo: declaracao.simbolo.hashArquivo,
            linha: declaracao.simbolo.linha,
            colunaInicio: declaracao.simbolo.colunaInicio,
            colunaFim: declaracao.simbolo.colunaFim,
        });

        // TODO: Verificar inicializador.

        return Promise.resolve();
    }

    override visitarDeclaracaoVar(declaracao: Var): Promise<any> {
        this.verificarTipoAtribuido(declaracao);

        if (declaracao.tipoExplicito && declaracao.tipoOriginal) {
            this.marcarTipoComoUsado(declaracao.tipoOriginal);
        }

        if (declaracao.inicializador) {
            this.marcarVariaveisUsadasEmExpressao(declaracao.inicializador);
            // Verifica operações binárias no inicializador
            this.verificarExpressao(declaracao.inicializador);

            switch (declaracao.inicializador.constructor) {
                case FuncaoConstruto:
                    const funcaoConstruto = declaracao.inicializador as FuncaoConstruto;
                    if (funcaoConstruto.parametros.length >= 255) {
                        this.erro(
                            declaracao.simbolo,
                            'Função não pode ter mais de 255 parâmetros.'
                        );
                    }
                    // Valida tipo de retorno para funções anônimas atribuídas a variáveis
                    if (funcaoConstruto.tipo) {
                        const tipoRetornoFuncao = funcaoConstruto.tipo;
                        if (!['vazio', 'qualquer'].includes(tipoRetornoFuncao)) {
                            const todosOsCaminhosRetornam = this.todosOsCaminhosRetornam(
                                funcaoConstruto.corpo
                            );

                            if (!todosOsCaminhosRetornam) {
                                this.erro(
                                    declaracao.simbolo,
                                    `Função '${declaracao.simbolo.lexema}' deve retornar '${tipoRetornoFuncao}' em todos os caminhos de execução.`
                                );
                            }

                            const funcaoContemRetorno = funcaoConstruto.corpo.find(
                                (c) => c instanceof Retorna
                            ) as Retorna;

                            if (funcaoContemRetorno && funcaoContemRetorno.valor) {
                                const tipoValor = typeof funcaoContemRetorno.valor.valor;
                                if (!['qualquer'].includes(tipoRetornoFuncao)) {
                                    if (tipoValor === 'string' && tipoRetornoFuncao !== 'texto') {
                                        this.erro(
                                            declaracao.simbolo,
                                            `Esperado retorno do tipo '${tipoRetornoFuncao}' dentro da função.`
                                        );
                                    }
                                    if (
                                        tipoValor === 'number' &&
                                        !tiposNumericosPrimitivos.includes(tipoRetornoFuncao)
                                    ) {
                                        this.erro(
                                            declaracao.simbolo,
                                            `Esperado retorno do tipo '${tipoRetornoFuncao}' dentro da função.`
                                        );
                                    }
                                }
                            }
                        }
                    }
                    break;
            }
        }

        let valorInicializador: any = undefined;
        if (declaracao.inicializador) {
            if (declaracao.inicializador.hasOwnProperty('valor')) {
                valorInicializador = (declaracao.inicializador as any).valor;
            } else {
                valorInicializador = declaracao.inicializador;
            }
        }

        // Inferir tipo do inicializador se não foi especificado explicitamente
        let tipoInferido: string | undefined = declaracao.tipo;
        if (!tipoInferido && declaracao.inicializador) {
            const tipoInicializador = this.obterTipoExpressao(declaracao.inicializador);
            if (tipoInicializador) {
                tipoInferido = tipoInicializador;
            }
        }

        // Sugestão de tipo melhor quando 'qualquer' é usado explicitamente
        if (
            declaracao.tipoExplicito &&
            declaracao.tipoOriginal === 'qualquer' &&
            declaracao.inicializador
        ) {
            const tipoMelhor = this.obterTipoExpressao(declaracao.inicializador);
            if (tipoMelhor && tipoMelhor !== 'qualquer') {
                this.sugestao(declaracao.simbolo, 'Um tipo melhor pode ser inferido.', [
                    {
                        titulo: `Alterar tipo para '${tipoMelhor}'`,
                        textoOriginal: 'qualquer',
                        textoSubstituto: tipoMelhor,
                        linha: declaracao.simbolo.linha,
                        colunaInicio: declaracao.simbolo.colunaInicio || 0,
                        colunaFim: declaracao.simbolo.colunaFim || 0,
                    },
                ]);
            }
        }

        const variavel: EscopoVariavel = {
            nome: declaracao.simbolo.lexema,
            tipo: tipoInferido || 'qualquer',
            imutavel: false,
            valor: valorInicializador,
            inicializada:
                declaracao.inicializador !== null && declaracao.inicializador !== undefined,
            usada: false,
            hashArquivo: declaracao.simbolo.hashArquivo,
            linha: declaracao.simbolo.linha,
            colunaInicio: declaracao.simbolo.colunaInicio,
            colunaFim: declaracao.simbolo.colunaFim,
        };

        const declaradaComSucesso = this.gerenciadorEscopos.declarar(
            declaracao.simbolo.lexema,
            variavel
        );

        if (!declaradaComSucesso) {
            const variavelExistente = this.gerenciadorEscopos.buscarNoEscopoAtual(
                declaracao.simbolo.lexema
            );

            this.aviso(
                declaracao.simbolo,
                `Variável '${declaracao.simbolo.lexema}' já foi declarada na linha ${variavelExistente?.linha}.`
            );
        }

        return Promise.resolve();
    }

    override visitarExpressaoFormatacaoEscrita(expressao: FormatacaoEscrita): Promise<any> {
        if (expressao.expressao) {
            /* for (const expressao of expressao.expressoes) {
                if (expressao instanceof Variavel) {
                    this.gerenciadorEscopos.marcarComoUsada(expressao.simbolo.lexema);
                }
                // Recursively check for variables in more complex expressions
                this.marcarVariaveisUsadasEmExpressao(expressao);
            } */
        }

        return Promise.resolve();
    }

    override visitarExpressaoRetornar(declaracao: Retorna): Promise<RetornoQuebra> {
        if (declaracao.valor) {
            this.marcarVariaveisUsadasEmExpressao(declaracao.valor);
        }
        return Promise.resolve(undefined as unknown as RetornoQuebra);
    }

    override visitarExpressaoDeVariavel(expressao: Variavel | ConstrutoInterface): Promise<any> {
        if (expressao instanceof Variavel) {
            return this.verificarVariavel(expressao);
        }

        return Promise.resolve();
    }

    protected override obterTipoExpressao(expressao: ConstrutoInterface): string | null {
        const tipoBase = super.obterTipoExpressao(expressao);
        if (tipoBase) return tipoBase;

        if (expressao instanceof Chamada && expressao.entidadeChamada instanceof Variavel) {
            const nomeCallee = (expressao.entidadeChamada as Variavel).simbolo.lexema;
            if (this.classesRegistradas.has(nomeCallee)) return nomeCallee;
        }
        return null;
    }

    private resolverTipoObjeto(objeto: ConstrutoInterface): string | null {
        if (objeto instanceof Variavel) {
            if (objeto.simbolo.lexema === 'isto' && this.classeAtualEmAnalise) {
                return this.classeAtualEmAnalise.simbolo.lexema;
            }
            return this.gerenciadorEscopos.buscar(objeto.simbolo.lexema)?.tipo ?? null;
        }
        if (objeto instanceof Chamada && objeto.entidadeChamada instanceof Variavel) {
            const nomeCallee = (objeto.entidadeChamada as Variavel).simbolo.lexema;
            if (this.classesRegistradas.has(nomeCallee)) return nomeCallee;
        }
        return null;
    }

    private estaEmClasseOuSubclasse(nomeClasse: string): boolean {
        const visitados = new Set<string>();
        const pilha: (Classe | null)[] = [this.classeAtualEmAnalise];
        while (pilha.length > 0) {
            const atual = pilha.pop();
            if (!atual) continue;
            if (visitados.has(atual.simbolo.lexema)) continue;
            visitados.add(atual.simbolo.lexema);
            if (atual.simbolo.lexema === nomeClasse) return true;
            for (const sc of atual.superClasses) {
                const pai = this.classesRegistradas.get(sc.simbolo.lexema) ?? null;
                if (pai) pilha.push(pai);
            }
        }
        return false;
    }

    override async visitarExpressaoAcessoMetodoOuPropriedade(
        expressao: AcessoMetodoOuPropriedade
    ): Promise<any> {
        const nomeMembro = expressao.simbolo.lexema;
        const tipoObjeto = this.resolverTipoObjeto(expressao.objeto);
        if (!tipoObjeto) return;

        const classeDef = this.classesRegistradas.get(tipoObjeto);
        if (!classeDef) return;

        // Busca o membro na classe e em toda a hierarquia de superclasses.
        // Uma superclasse desconhecida (por exemplo, importada de um módulo que não
        // pôde ser resolvido) pode conter o membro: nesse caso, não há como afirmar
        // que ele não existe.
        let hierarquiaIncompleta = false;
        const encontrarMembroNaHierarquia = (classe: Classe): any => {
            const encontrado =
                classe.metodos.find((m) => m.simbolo.lexema === nomeMembro) ??
                classe.propriedades.find((p) => p.nome.lexema === nomeMembro);
            if (encontrado) return encontrado;
            for (const sc of classe.superClasses) {
                const pai = this.classesRegistradas.get(sc.simbolo.lexema);
                if (pai) {
                    const membroPai = encontrarMembroNaHierarquia(pai);
                    if (membroPai) return membroPai;
                } else {
                    hierarquiaIncompleta = true;
                }
            }
            return undefined;
        };

        const membro = encontrarMembroNaHierarquia(classeDef);
        if (!membro && hierarquiaIncompleta) {
            return;
        }
        if (!membro && tipoMembroImplicito(classeDef, nomeMembro)) {
            return;
        }
        if (!membro) {
            const mensagemErro = `Método não encontrado na classe '${tipoObjeto}': ${nomeMembro}.`;
            this.erro(expressao.simbolo, mensagemErro, 'SEMANTICO_METODO_NAO_ENCONTRADO');
            const diagnostico = this.diagnosticos.find(
                (d) => d.linha === expressao.simbolo.linha && d.mensagem === mensagemErro
            );
            if (diagnostico) {
                diagnostico.correcaoMetodo = {
                    tipo: 'implementar-metodo',
                    nomeClasse: tipoObjeto,
                    nomeMetodo: nomeMembro,
                    linhaDeclaracaoClasse: classeDef.linha,
                    hashArquivoClasse: classeDef.hashArquivo,
                };
            }
            return;
        }

        if (membro.acesso === 'privado') {
            if (this.classeAtualEmAnalise?.simbolo.lexema !== tipoObjeto) {
                this.erro(
                    expressao.simbolo,
                    `Membro '${nomeMembro}' é privado e não pode ser acessado fora da classe '${tipoObjeto}'.`
                );
            }
        } else if (membro.acesso === 'protegido') {
            if (!this.estaEmClasseOuSubclasse(tipoObjeto)) {
                this.erro(
                    expressao.simbolo,
                    `Membro '${nomeMembro}' é protegido e não pode ser acessado fora da hierarquia da classe '${tipoObjeto}'.`
                );
            }
        }
    }

    override async visitarDeclaracaoClasse(declaracao: Classe): Promise<any> {
        for (const superClasseVariavel of declaracao.superClasses) {
            const nomeSuperclasse: string = superClasseVariavel.simbolo.lexema;
            if (nomeSuperclasse === declaracao.simbolo.lexema) {
                this.erro(
                    superClasseVariavel.simbolo,
                    `A classe '${declaracao.simbolo.lexema}' não pode herdar de si mesma.`
                );
            } else if (
                !this.classesDeclaradas.has(nomeSuperclasse) &&
                !this.classesRegistradas.has(nomeSuperclasse)
            ) {
                this.erro(
                    superClasseVariavel.simbolo,
                    `Superclasse '${nomeSuperclasse}' não foi declarada.`
                );
            }
        }

        this.classesDeclaradas.add(declaracao.simbolo.lexema);
        this.classesRegistradas.set(declaracao.simbolo.lexema, declaracao);

        // Superclasses, interfaces implementadas e tipos usados em anotações de
        // propriedades e métodos contam como uso dos nomes correspondentes.
        for (const superClasse of declaracao.superClasses) {
            const nomeSuperclasse = superClasse?.simbolo?.lexema;
            if (nomeSuperclasse) this.gerenciadorEscopos.marcarComoUsada(nomeSuperclasse);
        }
        for (const interfaceImplementada of declaracao.implementa || []) {
            this.gerenciadorEscopos.marcarComoUsada(interfaceImplementada.lexema);
        }
        for (const propriedade of declaracao.propriedades) {
            this.marcarTipoComoUsado(propriedade.tipo);
        }
        for (const metodo of declaracao.metodos) {
            this.marcarTipoComoUsado(metodo.funcao.tipo);
            for (const parametro of metodo.funcao.parametros) {
                this.marcarTipoComoUsado(parametro.tipoDado);
            }
        }

        // Visita corpos dos métodos com contexto de classe ativo.
        // Métodos abstratos implícitos e métodos de classes estrangeiras têm corpo vazio —
        // não há declarações para visitar.
        const classeAnterior = this.classeAtualEmAnalise;
        this.classeAtualEmAnalise = declaracao;
        if (!declaracao.estrangeira) {
            for (const metodo of declaracao.metodos) {
                if (metodo.abstrato) continue;
                const tipoRetornoMetodo = metodo.funcao.tipo;
                if (
                    tipoRetornoMetodo &&
                    !['vazio', 'qualquer'].includes(tipoRetornoMetodo) &&
                    metodo.funcao.corpo.length === 0
                ) {
                    this.aviso(
                        metodo.simbolo,
                        `Método especifica tipo de retorno '${tipoRetornoMetodo}', mas não há qualquer retorno correspondente no corpo do método.`
                    );
                }
                this.gerenciadorEscopos.empilharEscopo();
                try {
                    for (const parametro of metodo.funcao.parametros) {
                        this.gerenciadorEscopos.declarar(parametro.nome.lexema, {
                            nome: parametro.nome.lexema,
                            tipo: parametro.tipoDado || 'qualquer',
                            imutavel: false,
                            valor: undefined,
                            inicializada: true,
                            usada: true,
                            hashArquivo: parametro.nome.hashArquivo,
                            linha: parametro.nome.linha,
                        });
                    }
                    for (const declaracao of metodo.funcao.corpo) {
                        await declaracao.aceitar(this);
                    }
                } finally {
                    this.gerenciadorEscopos.desempilharEscopo();
                }
            }
        }
        this.classeAtualEmAnalise = classeAnterior;
    }

    async visitarDeclaracaoDefinicaoFuncao(declaracao: FuncaoDeclaracao): Promise<any> {
        if (declaracao.funcao.tipo === undefined) {
            this.erro(declaracao.simbolo, `Declaração de retorno da função é inválido.`);
        }

        if (declaracao.funcao.parametros.length >= 255) {
            this.erro(declaracao.simbolo, 'Função não pode ter mais de 255 parâmetros.');
        }

        for (const parametro of declaracao.funcao.parametros) {
            this.marcarTipoComoUsado(parametro.tipoDado);
        }

        let tipoRetornoFuncao = declaracao.funcao.tipo;
        if (tipoRetornoFuncao) {
            this.marcarTipoComoUsado(tipoRetornoFuncao);

            if (!['vazio', 'qualquer'].includes(tipoRetornoFuncao)) {
                if (declaracao.funcao.corpo.length === 0) {
                    this.aviso(
                        declaracao.simbolo,
                        `Método especifica tipo de retorno '${tipoRetornoFuncao}', mas não há qualquer retorno correspondente no corpo do método.`
                    );
                } else {
                    const todosOsCaminhosRetornam = this.todosOsCaminhosRetornam(
                        declaracao.funcao.corpo
                    );

                    if (!todosOsCaminhosRetornam) {
                        this.erro(
                            declaracao.simbolo,
                            `Função '${declaracao.simbolo.lexema}' deve retornar '${tipoRetornoFuncao}' em todos os caminhos de execução.`
                        );
                    }
                }
            }

            let retornos: Retorna[] = [];
            for (const declaracaoCorpo of declaracao.funcao.corpo) {
                retornos = retornos.concat(buscarRetornos(declaracaoCorpo));
            }
            // Filtra retornos com tipo 'qualquer' (não determinado em tempo de análise sintática)
            const retornosComTipoIndeterminado = retornos.filter(
                (retorno: Retorna) =>
                    retorno.valor !== null &&
                    retorno.valor !== undefined &&
                    retorno.tipo === 'qualquer'
            );

            // Se a função é 'vazio' e há retornos com tipo indeterminado,
            // tenta inferir o tipo e fornece mensagem útil ao desenvolvedor
            if (
                tipoRetornoFuncao === 'vazio' &&
                declaracao.funcao.tipoExplicito &&
                retornosComTipoIndeterminado.length > 0
            ) {
                const retornoComValor = retornosComTipoIndeterminado[0];
                const valorRetorno = retornoComValor.valor as ConstrutoInterface;
                const tipoInferido = this.obterTipoExpressao(valorRetorno);

                if (tipoInferido && tipoInferido !== 'qualquer') {
                    this.erro(
                        declaracao.simbolo,
                        `A função não pode ter nenhum tipo de retorno. Tipo inferido do retorno: '${tipoInferido}'.`
                    );
                } else {
                    this.erro(declaracao.simbolo, `A função não pode ter nenhum tipo de retorno.`);
                }
            } else {
                // Verifica tipos de retorno para funções não-vazio
                const retornoComValor = retornos.find(
                    (retorno: Retorna) => retorno.valor !== null && retorno.valor !== undefined
                );

                if (retornoComValor) {
                    const tipoValor = typeof retornoComValor.valor?.valor;
                    if (!['qualquer'].includes(tipoRetornoFuncao)) {
                        if (tipoValor === 'string' && tipoRetornoFuncao !== 'texto') {
                            this.erro(
                                declaracao.simbolo,
                                `Esperado retorno do tipo '${tipoRetornoFuncao}' dentro da função.`
                            );
                        }
                        if (
                            tipoValor === 'number' &&
                            !tiposNumericosPrimitivos.includes(tipoRetornoFuncao)
                        ) {
                            this.erro(
                                declaracao.simbolo,
                                `Esperado retorno do tipo '${tipoRetornoFuncao}' dentro da função.`
                            );
                        }
                    }
                }
            }
        }

        this.funcoes[declaracao.simbolo.lexema] = {
            valor: declaracao.funcao,
        };

        this.gerenciadorEscopos.empilharEscopo();

        try {
            for (const parametro of declaracao.funcao.parametros) {
                this.gerenciadorEscopos.declarar(parametro.nome.lexema, {
                    nome: parametro.nome.lexema,
                    tipo: parametro.tipoDado || 'qualquer',
                    imutavel: false,
                    valor: undefined,
                    inicializada: true,
                    usada: false,
                    hashArquivo: parametro.nome.hashArquivo,
                    linha: parametro.nome.linha,
                });
            }

            for (const declaracaoCorpo of declaracao.funcao.corpo) {
                await declaracaoCorpo.aceitar(this);
            }
        } finally {
            this.gerenciadorEscopos.desempilharEscopo();
        }

        return Promise.resolve();
    }

    /**
     * Marca como usados os nomes que aparecem em uma anotação de tipo,
     * inclusive em vetores (`Tipo[]`) e tipos compostos (`dicionário<texto, Tipo>`).
     */
    protected marcarTipoComoUsado(tipo: string | undefined | null): void {
        if (!tipo) return;
        for (const nome of tipo.match(/[A-Za-z_À-ÿ][\wÀ-ÿ]*/g) || []) {
            this.gerenciadorEscopos.marcarComoUsada(nome);
        }
    }

    verificarVariaveisNaoUsadas(): void {
        const naoUsadas = this.gerenciadorEscopos.obterVariaveisNaoUsadas();

        for (let variavel of naoUsadas) {
            // Verifica se já existe um erro associado à variável.
            const temErro = this.diagnosticos.some(
                (d) =>
                    d.severidade === DiagnosticoSeveridade.ERRO &&
                    d.simbolo?.lexema === variavel.nome
            );

            // Se a variável já tem um erro associado, não emitir aviso de não usada.
            if (temErro) {
                continue;
            }

            this.aviso(
                {
                    lexema: variavel.nome,
                    linha: variavel.linha,
                    tipo: variavel.tipo,
                    hashArquivo: variavel.hashArquivo,
                    colunaInicio: variavel.colunaInicio,
                    colunaFim: variavel.colunaFim,
                } as SimboloInterface,
                variavel.importada
                    ? `Importação '${variavel.nome}' nunca é usada.`
                    : `Variável '${variavel.nome}' foi declarada mas nunca usada.`,
                'SEMANTICO_VARIAVEL_NAO_UTILIZADA'
            );
        }
    }

    async analisar(declaracoes: Declaracao[]): Promise<RetornoAnalisadorSemanticoInterface> {
        this.gerenciadorEscopos = new GerenciadorEscopos();
        // Classes nativas primeiro: classes externas de mesmo nome prevalecem, exceto
        // marcadores sem membros (ferramentas registram, por exemplo, uma classe
        // `Excecao` vazia só para que ela seja aceita como superclasse).
        const classesConhecidas = new Map<string, Classe>(
            criarClassesNativas().map((classe) => [classe.simbolo.lexema, classe] as [string, Classe])
        );
        for (const [nome, classe] of this.classesExternasRegistradas) {
            const ehMarcadorSemMembros =
                !(classe.metodos?.length) && !(classe.propriedades?.length) && !classe.superClasse;
            if (classesConhecidas.has(nome) && ehMarcadorSemMembros) {
                continue;
            }
            classesConhecidas.set(nome, classe);
        }
        this.classesDeclaradas = new Set<string>(classesConhecidas.keys());
        this.classesRegistradas = classesConhecidas;
        this.funcoesImportadasDeTestes = new Set<string>();
        this.classeAtualEmAnalise = null;
        this.atual = 0;
        this.diagnosticos = [];

        // Métodos declarados em extensões podem ser chamados sobre literais.
        this.metodosDeclaradosEmExtensoes = new Set<string>();
        for (const declaracao of declaracoes) {
            if (declaracao instanceof Extensao) {
                for (const metodo of declaracao.metodos) {
                    this.metodosDeclaradosEmExtensoes.add(metodo.simbolo.lexema);
                }
            }
        }

        // Funções de nível superior podem ser chamadas antes de sua declaração
        // no arquivo (por exemplo, dentro de outra função ou de um método).
        for (const declaracao of declaracoes) {
            if (declaracao instanceof FuncaoDeclaracao) {
                this.funcoes[declaracao.simbolo.lexema] = {
                    valor: declaracao.funcao,
                };
            }
        }

        try {
            while (this.atual < declaracoes.length) {
                await declaracoes[this.atual].aceitar(this);
                this.atual++;
            }
        } catch (erro) {
            console.error('Erro durante análise semântica:', erro);
        }

        // Verifica variáveis não usadas ao final
        this.verificarVariaveisNaoUsadas();

        this.verificarTextosEntreAspasSimples(declaracoes);

        return {
            diagnosticos: this.diagnosticos,
        } as RetornoAnalisadorSemanticoInterface;
    }

    /**
     * Aspas simples são para um único caractere, e aspas duplas para textos
     * (issue #1537). Literais entre aspas simples que não têm exatamente um
     * caractere, como `'abc'` ou `''`, continuam sendo textos, mas geram um aviso.
     * @param {Declaracao[]} declaracoes As declarações analisadas.
     */
    private verificarTextosEntreAspasSimples(declaracoes: Declaracao[]): void {
        const visitados = new Set<object>();
        const pendentes: unknown[] = [...declaracoes];

        while (pendentes.length > 0) {
            const atual = pendentes.pop();
            if (atual === null || typeof atual !== 'object' || visitados.has(atual)) {
                continue;
            }

            visitados.add(atual);

            if (
                atual instanceof Literal &&
                atual.delimitadorTexto === "'" &&
                typeof atual.valor === 'string' &&
                !ehUmCaractere(atual.valor)
            ) {
                this.aviso(
                    {
                        lexema: `'${atual.valor}'`,
                        tipo: 'TEXTO',
                        linha: atual.linha,
                        hashArquivo: atual.hashArquivo,
                    } as SimboloInterface,
                    `Aspas simples são para um único caractere. Use aspas duplas para textos: "${atual.valor}".`,
                    'SEMANTICO_TEXTO_ENTRE_ASPAS_SIMPLES'
                );
            }

            pendentes.push(...Object.values(atual));
        }
    }
}


