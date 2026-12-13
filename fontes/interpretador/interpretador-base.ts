import {
    descreverTipoValor,
    ehTipoComposto,
    ehTipoEscalarNaoAnulavel,
    valorCompativelComTipo,
    valorPadraoParaTipo,
    verificarElementoTipoComposto,
    descreverIncompatibilidadeTipoComposto,
} from './conversao-tipos';
import { descreverIncompatibilidadeTipoExplicito } from './verificacao-tipo-explicito';
import { paraTextoComMetodoDeClasse } from './texto-objeto';
import { construtosDaTupla, ehTupla, elementosDaTupla } from './tuplas';
import { ehDicionario, elementosDoPar, paresDoDicionario } from './pares-dicionario';
import hrtime from 'browser-process-hrtime';
import { DespachadorFFIInterface } from '../ffi';

import {
    BlocoPegue,
    Bloco,
    CabecalhoPrograma,
    Classe,
    Comentario,
    Const,
    ConstMultiplo,
    Continua,
    Declaracao,
    Enquanto,
    Escolha,
    Escreva,
    EscrevaMesmaLinha,
    Expressao,
    Extensao,
    Falhar,
    Fazer,
    FuncaoDeclaracao,
    Importar,
    InicioAlgoritmo,
    InterfaceDeclaracao,
    Para,
    ParaCada,
    Retorna,
    Se,
    TendoComo,
    Tente,
    TextoDocumentacao,
    Var,
    VarMultiplo,
} from '../declaracoes';
import {
    Caractere,
    caractereParaTexto,
    Chamavel,
    DescritorTipoClasse,
    DeleguaFuncao,
    MetodoPolimorfico,
    ObjetoDeleguaClasse,
    DeleguaModulo,
    FuncaoPadrao,
    ObjetoPadrao,
    OBJETO_BASE,
    EXCECAO_BASE,
} from './estruturas';
import {
    AcessoIndiceVariavel,
    AcessoIntervaloVariavel,
    AcessoMetodo,
    AcessoMetodoOuPropriedade,
    AcessoPropriedade,
    Agrupamento,
    ArgumentoReferenciaFuncao,
    AtribuicaoMultipla,
    AtribuicaoPorIndice,
    Atribuir,
    Chamada,
    ComentarioComoConstruto,
    Constante,
    DefinirValor,
    Dicionario,
    Dupla,
    ExpressaoRegular,
    FimPara,
    FormatacaoEscrita,
    FuncaoConstruto,
    Leia,
    Literal,
    Logico,
    ReferenciaFuncao,
    Separador,
    Super,
    TipoDe,
    SeletorTuplas,
    Tupla,
    TuplaN,
    Unario,
    Variavel,
    Vetor,
    Isto,
    Binario,
} from '../construtos';
import { ErroInterpretadorInterface } from '../interfaces/erros/erro-interpretador-interface';
import { RetornoInterpretadorInterface } from '../interfaces/retornos/retorno-interpretador-interface';
import { EscopoExecucaoInterface } from '../interfaces/escopo-execucao';
import { PilhaEscoposExecucao } from './pilha-escopos-execucao';
import { ContinuarQuebra, obterQuebra, Quebra, RetornoQuebra, SustarQuebra } from '../quebras';
import { PilhaEscoposExecucaoInterface } from '../interfaces/pilha-escopos-execucao-interface';
import { inferirTipoVariavel } from '../inferenciador';
import { Simbolo } from '../lexador/simbolo';
import { MetodoPrimitiva } from './estruturas/metodo-primitiva';
import { ArgumentoInterface } from './argumento-interface';

import { MicroLexador } from '../lexador';
import { MicroAvaliadorSintatico } from '../avaliador-sintatico';
import { MicroAvaliadorSintaticoBase } from '../avaliador-sintatico/micro-avaliador-sintatico-base';

import { EspacoMemoria } from './espaco-memoria';
import { ErroEmTempoDeExecucao } from '../excecoes';
import { encadear } from './encadear';
import { divisaoInteira, ehDivisaoDeLongoPorZero, resto } from './aritmetica';
import {
    ConstrutoInterface,
    InterpretadorInterface,
    ResultadoParcialInterpretadorInterface,
    SimboloInterface,
    VariavelInterface,
} from '../interfaces';

import primitivasDicionario from '../bibliotecas/primitivas-dicionario';
import primitivasNumero from '../bibliotecas/primitivas-numero';
import primitivasTexto from '../bibliotecas/primitivas-texto';
import primitivasTupla from '../bibliotecas/primitivas-tupla';
import { PrimitivaInterface } from '../interfaces/primitiva-interface';

import tiposDeSimbolos from '../tipos-de-simbolos/delegua';
import tipoDeDadosPrimitivos from '../tipos-de-dados/primitivos';
import tipoDeDadosDelegua from '../tipos-de-dados/delegua';
import primitivasVetor from '../bibliotecas/primitivas-vetor';
import { reordenarClassesPorHeranca } from './reordenar-classes';

/**
 * O Interpretador visita todos os elementos complexos gerados pelo avaliador sintático (_parser_),
 * e de fato executa a lógica de programação descrita no código. Este interpretador base é usado
 * por Delégua e todos os seus dialetos, contendo somente os pontos em comum entre todas as
 * linguagens.
 *
 * O Interpretador Base não contém dependências com o Node.js. É
 * recomendado para uso em execuções que ocorrem no navegador de internet.
 */
export class InterpretadorBase implements InterpretadorInterface {
    diretorioBase: string;
    erros: ErroInterpretadorInterface[];
    declaracoes: Declaracao[];
    resultadoInterpretador: ResultadoParcialInterpretadorInterface[] = [];
    linhaDeclaracaoAtual: number = -1;
    hashArquivoDeclaracaoAtual: number = -1;
    classeAtualEmExecucao: any = null;

    // Esta variável indica que uma propriedade de um objeto
    // não precisa da palavra `isto` para ser acessada, ou seja,
    // `minhaPropriedade` e `isto.minhaPropriedade` são a mesma coisa.
    // Potigol, por exemplo, é um dialeto que tem essa característica.
    expandirPropriedadesDeObjetosEmEspacoMemoria: boolean;

    // Esta variável indica que propriedades de classes precisam ser
    // declaradas para serem válidas.
    // Delégua e Pituguês são dialetos que requerem a declaração
    // de propriedades de classes.
    requerDeclaracaoPropriedades: boolean;

    performance: boolean;
    funcaoDeRetorno: Function | undefined = undefined;
    funcaoDeRetornoMesmaLinha: Function | undefined = undefined;
    interfaceDeEntrada: any = undefined; // Originalmente é `readline.Interface`
    interfaceEntradaSaida: any = undefined;
    funcaoVerificarIteracao: (() => Promise<void>) | undefined = undefined;
    emDeclaracaoTente: boolean = false;

    /**
     * Erros já registrados em `this.erros`. Um erro é registrado uma única vez,
     * no ponto mais interno em que é capturado, e depois propagado até o escopo
     * raiz (ou até um `tente`).
     */
    protected errosRegistrados: WeakSet<object> = new WeakSet<object>();

    pilhaEscoposExecucao: PilhaEscoposExecucaoInterface;

    // typeName → methodName → DeleguaFuncao
    extensoesGlobais: Map<string, Map<string, DeleguaFuncao>> = new Map();
    // hashArquivo → typeName → methodName → DeleguaFuncao
    extensoesModulo: Map<number, Map<string, Map<string, DeleguaFuncao>>> = new Map();

    microLexador: MicroLexador = new MicroLexador();
    microAvaliadorSintatico: MicroAvaliadorSintaticoBase = new MicroAvaliadorSintatico();

    /**
     * Despachador FFI opcional. Quando presente, é invocado ao visitar uma
     * `classe estrangeira` com `@definicao`, permitindo que o runtime forneça
     * métodos vinculados a bibliotecas nativas (ex.: via `koffi` em Node.js).
     * Quando ausente, o comportamento padrão é preservado: a classe recebe
     * `estrangeira = true` e lança erro ao ser instanciada diretamente.
     */
    despachadorFFI?: DespachadorFFIInterface;

    regexInterpolacao = /\${(.*?)}/g;

    // Número de iterações entre cada cessão de controle ao loop de eventos do JavaScript.
    // Isso permite que laços de repetição longos ou infinitos não bloqueiem o loop de eventos.
    private iteracoesParaCederControle = 1000;

    private tiposNumericos = [
        tipoDeDadosDelegua.INTEIRO,
        tipoDeDadosDelegua.LONGO,
        tipoDeDadosDelegua.NUMERO,
        tipoDeDadosDelegua.NÚMERO,
        tipoDeDadosDelegua.REAL,
    ];

    lancarErroPorDivisaoPorZero = false;

    /**
     * Gancho opcional para instrumentação de cobertura de ramos.
     * Subclasses (como `InterpretadorComImportacao` em delegua-node) podem sobrescrever
     * este método para registrar qual ramo de uma estrutura de controle foi executado.
     * @param hashArquivo Identificador do arquivo-fonte.
     * @param linha Linha da declaração de controle.
     * @param ramo O ramo executado: 'verdadeiro', 'falso', 'senao', 'caso-padrao', ou 'iteracao'.
     */
    protected registrarRamo?(hashArquivo: number, linha: number, ramo: 'verdadeiro' | 'falso' | 'senao' | 'caso-padrao' | 'iteracao'): void;

    constructor(
        diretorioBase: string,
        performance = false,
        funcaoDeRetorno: Function | undefined = undefined,
        funcaoDeRetornoMesmaLinha: Function | undefined = undefined
    ) {
        this.diretorioBase = diretorioBase;
        this.performance = performance;

        this.funcaoDeRetorno = funcaoDeRetorno || console.log;
        const _process = (globalThis as any).process;
        this.funcaoDeRetornoMesmaLinha =
            funcaoDeRetornoMesmaLinha ||
            (_process?.stdout?.write
                ? _process.stdout.write.bind(_process.stdout)
                : (texto: string) => console.log(texto));

        this.erros = [];
        this.declaracoes = [];
        this.resultadoInterpretador = [];

        // Isso existe por causa de Potigol.
        // Para acessar uma variável de classe, não é preciso a palavra `isto`.
        this.expandirPropriedadesDeObjetosEmEspacoMemoria = false;

        // Por padrão é verdadeiro porque Delégua e Pituguês usam
        // o interpretador base como implementação padrão.
        this.requerDeclaracaoPropriedades = true;

        this.pilhaEscoposExecucao = new PilhaEscoposExecucao();
        const escopoExecucao: EscopoExecucaoInterface = {
            declaracoes: [],
            declaracaoAtual: 0,
            espacoMemoria: new EspacoMemoria(),
            finalizado: false,
            tipo: 'outro',
            emLacoRepeticao: false,
        };
        this.pilhaEscoposExecucao.empilhar(escopoExecucao);

        // Registrar a classe base `Objeto` no escopo global.
        this.pilhaEscoposExecucao.definirVariavel('Objeto', OBJETO_BASE);
        this.pilhaEscoposExecucao.definirVariavel('Excecao', EXCECAO_BASE);
    }

    /**
     * Cede o controle ao loop de eventos do JavaScript, mas só de fato a cada
     * `iteracoesParaCederControle` chamadas — nos outros casos retorna `undefined` diretamente,
     * sem alocar Promise nem agendar microtarefa, já que isto é chamado em toda iteração de todo
     * laço (`enquanto`, `para`) e o custo de um `await` "inútil" 999 em 1000 vezes se acumula.
     */
    protected cederControle(iteracoes: number): any {
        if (iteracoes % this.iteracoesParaCederControle === 0) {
            return new Promise<void>((resolve) => {
                const _setImmediate = (globalThis as any).setImmediate;
                if (_setImmediate) {
                    _setImmediate(resolve);
                } else {
                    setTimeout(resolve, 0);
                }
            });
        }

        return undefined;
    }

    visitarDeclaracaoTextoDocumentacao(declaracao: TextoDocumentacao): Promise<any> | void {
        throw new Error('Método não implementado.');
    }

    visitarExpressaoSeparador(expressao: Separador): Promise<any> | void {
        throw new Error('Método não implementado.');
    }

    visitarExpressaoComentario(expressao: ComentarioComoConstruto): Promise<any> | void {
        throw new Error('Método não implementado.');
    }

    /**
     * Usado para chamadas de métodos de primitiva.
     * Sendo uma variável ou constante, a primitiva precisa atualizar a referência
     * para o objeto que está sendo acessado.
     * @param {ConstrutoInterface} objetoAcessado O objeto que está sendo acessado.
     * @returns O nome desse objeto, se ele for uma variável ou constante.
     * @see resolverValor
     */
    protected resolverNomeObjectoAcessado(objetoAcessado: ConstrutoInterface): string {
        // Tuplas escritas diretamente, como em `(1, 2).primeiro`, não têm nome (issue #1531).
        if (objetoAcessado instanceof Tupla) {
            return '';
        }

        switch (objetoAcessado.constructor) {
            // Habilitado somente quando vetores forem repassados para o montão.
            /* case AcessoMetodoOuPropriedade:
                return (objetoAcessado as AcessoMetodoOuPropriedade).simbolo.lexema;
            case AcessoIndiceVariavel:
                return this.resolverNomeObjectoAcessado((objetoAcessado as AcessoIndiceVariavel).entidadeChamada); */
            case Chamada:
                return this.resolverNomeObjectoAcessado(
                    (objetoAcessado as Chamada).entidadeChamada
                );
            case Agrupamento:
                return this.resolverNomeObjectoAcessado((objetoAcessado as Agrupamento).expressao);
            case Constante:
                return (objetoAcessado as Constante).simbolo.lexema;
            case AcessoMetodo:
            case AcessoMetodoOuPropriedade:
            case AcessoIndiceVariavel:
            case AcessoIntervaloVariavel:
            case Binario:
            case Dicionario:
            case Leia:
            case Literal:
            case Unario:
            case Vetor:
                return '';
            case Isto:
                return (objetoAcessado as Isto).simboloChave.lexema;
            case Super:
                return (objetoAcessado as Super).simboloChave.lexema;
            case Variavel:
                return (objetoAcessado as Variavel).simbolo.lexema;
        }

        throw new ErroEmTempoDeExecucao(
            (objetoAcessado as any).simbolo,
            `Construto ${objetoAcessado.constructor.name} não possui resolução de nome apropriada.`
        );
    }

    resolverValor(objeto: any) {
        if (objeto === null || objeto === undefined) {
            return objeto;
        }

        if (objeto.hasOwnProperty('valor')) {
            return objeto.valor;
        }

        return objeto;
    }

    /**
     * Resolve valores recursivamente, incluindo valores aninhados em arrays e dicionários.
     * Remove metadados que não devem ser serializados.
     * @param objeto O objeto a ser resolvido
     * @returns O valor resolvido sem metadados
     */
    protected resolverValorRecursivo(objeto: any): any {
        // Null, undefined, ou tipos primitivos
        if (objeto === null || objeto === undefined || typeof objeto !== 'object') {
            return objeto;
        }

        // Resolve metadados primeiro (valorRetornado ou valor)
        if (objeto.hasOwnProperty && objeto.hasOwnProperty('valorRetornado')) {
            return this.resolverValorRecursivo(objeto.valorRetornado);
        }

        if (objeto.hasOwnProperty && objeto.hasOwnProperty('valor')) {
            return this.resolverValorRecursivo(objeto.valor);
        }

        // Se é array, resolve recursivamente todos os elementos
        if (Array.isArray(objeto)) {
            return objeto.map((elemento) => this.resolverValorRecursivo(elemento));
        }

        // Se é objeto plano, resolve recursivamente todas as propriedades
        if (objeto && objeto.constructor && objeto.constructor === Object) {
            const objetoResolvido: any = {};
            for (const chave in objeto) {
                objetoResolvido[chave] = this.resolverValorRecursivo(objeto[chave]);
            }
            return objetoResolvido;
        }

        // Outros tipos de objetos (Date, classes customizadas, etc.)
        return objeto;
    }

    async visitarExpressaoArgumentoReferenciaFuncao(
        expressao: ArgumentoReferenciaFuncao
    ): Promise<any> {
        const deleguaFuncao = this.pilhaEscoposExecucao.obterVariavelPorNome(
            expressao.simboloFuncao.lexema
        );

        return deleguaFuncao;
    }

    visitarExpressaoAcessoMetodo(expressao: AcessoMetodo): Promise<any> | void {
        throw new Error('Método não implementado.');
    }

    visitarExpressaoAcessoPropriedade(expressao: AcessoPropriedade): Promise<any> | void {
        throw new Error('Método não implementado.');
    }

    /**
     * Construtos de comentários não têm utilidade para o Interpretador.
     * Apenas retornamos `Promise.resolve()` para não termos erros.
     * @param declaracao A declaração de comentário.
     */
    visitarDeclaracaoComentario(declaracao: Comentario): Promise<any> {
        return Promise.resolve();
    }

    async visitarDeclaracaoTendoComo(declaracao: TendoComo): Promise<any> {
        throw new Error('Método não implementado.');
    }

    async visitarDeclaracaoInicioAlgoritmo(declaracao: InicioAlgoritmo): Promise<any> {
        throw new Error('Método não implementado.');
    }

    async visitarDeclaracaoCabecalhoPrograma(declaracao: CabecalhoPrograma): Promise<any> {
        throw new Error('Método não implementado.');
    }

    async visitarExpressaoTupla(expressao: Tupla): Promise<Tupla> {
        // A sintaxe `[(...)]` produz uma tupla de tamanho fixo (`Dupla`, `Trio` etc.).
        // Em tempo de execução, o resultado é uma tupla da mesma classe, com os
        // elementos já avaliados, e não um vetor (issue #1510).
        const elementos: Literal[] = [];
        for (const construto of construtosDaTupla(expressao)) {
            const valor = this.resolverValor(await this.avaliar(construto as ConstrutoInterface));
            elementos.push(new Literal(expressao.hashArquivo, expressao.linha, valor));
        }

        return new SeletorTuplas(...elementos) as Tupla;
    }

    async visitarExpressaoTuplaN(expressao: TuplaN): Promise<any> {
        const elementos = [];

        for (let i = 0; i < expressao.elementos.length; i++) {
            const res = await this.avaliar(expressao.elementos[i]);
            elementos.push(this.resolverValor(res));
        }

        const elementosComoConstrutos = elementos.map(
            (valor) => new Literal(expressao.hashArquivo, expressao.linha, valor)
        );

        return new TuplaN(expressao.hashArquivo, expressao.linha, elementosComoConstrutos);
    }

    async visitarExpressaoAtribuicaoPorIndicesMatriz(_: any): Promise<any> {
        throw new Error('Método não implementado.');
    }

    async visitarExpressaoAcessoElementoMatriz(_: any): Promise<any> {
        throw new Error('Método não implementado.');
    }

    protected textoParaRegex(texto: string): RegExp {
        const match = texto.match(/^([\/~@;%#'])(.*?)\1([gimsuy]*)$/);
        return match
            ? new RegExp(
                  match[2],
                  match[3]
                      .split('')
                      .filter((char, pos, flagArr) => flagArr.indexOf(char) === pos)
                      .join('')
              )
            : new RegExp(texto);
    }

    visitarExpressaoExpressaoRegular(expressao: ExpressaoRegular): Promise<RegExp> {
        return Promise.resolve(this.textoParaRegex(expressao.valor));
    }

    visitarExpressaoTipoDe(_: TipoDe): Promise<string> {
        throw new Error('Método não implementado.');
    }

    async visitarExpressaoFalhar(expressao: Falhar): Promise<any> {
        let valorAvaliado = expressao.explicacao;

        if (expressao.explicacao && typeof expressao.explicacao.aceitar === 'function') {
            valorAvaliado = await this.avaliar(expressao.explicacao);
            valorAvaliado = this.resolverValor(valorAvaliado);
        }

        let objetoDelegua: ObjetoDeleguaClasse;

        if (valorAvaliado instanceof ObjetoDeleguaClasse) {
            objetoDelegua = valorAvaliado;
        } else {
            let mensagem: string;
            if (valorAvaliado === null || valorAvaliado === undefined) {
                mensagem = 'nulo';
            } else if (typeof valorAvaliado === 'string') {
                mensagem = valorAvaliado;
            } else if (typeof valorAvaliado === 'object' && 'valor' in valorAvaliado) {
                mensagem = String(valorAvaliado.valor);
            } else {
                mensagem = this.paraTexto(valorAvaliado);
            }
            objetoDelegua = new ObjetoDeleguaClasse(EXCECAO_BASE);
            objetoDelegua.propriedades['mensagem'] = mensagem;
        }

        // Objeto sem a propriedade `mensagem`: a mensagem do erro é a sua
        // representação como texto, a mesma de `escreva(objeto)` (issue #1512).
        let mensagem = objetoDelegua.propriedades['mensagem'];
        if (mensagem === null || mensagem === undefined) {
            mensagem = await this.paraTextoComMetodoDeClasse(objetoDelegua);
        }

        const erro = new ErroEmTempoDeExecucao(expressao.simbolo, mensagem, expressao.linha);
        erro.valorDelegua = objetoDelegua;
        throw erro;
    }

    async visitarExpressaoFimPara(_: FimPara): Promise<any> {
        throw new Error('Método não implementado.');
    }

    async visitarExpressaoReferenciaFuncao(expressao: ReferenciaFuncao): Promise<any> {
        const deleguaFuncao = this.pilhaEscoposExecucao.obterReferenciaFuncao(expressao.idFuncao);
        return deleguaFuncao;
    }

    /**
     * Gancho opcional para instrumentação de cobertura de expressões.
     * Subclasses podem sobrescrever este método para registrar que uma expressão
     * em determinada linha foi avaliada.
     * @param hashArquivo Identificador do arquivo-fonte.
     * @param linha Linha da expressão avaliada.
     */
    protected registrarExpressao?(hashArquivo: number, linha: number): void;

    /**
     * Chama o método `aceitar` de um construto ou declaração, passando o
     * próprio interpretador como parâmetro.
     *
     * Isto é usado para saber qual método do próprio interpretador chamar
     * na sequência.
     * @param expressao A expressão, que pode ser um construto ou declaração.
     * @returns O retorno da execução do método de visita chamado.
     */
    avaliar(expressao: ConstrutoInterface | Declaracao): any {
        // Descomente o código abaixo quando precisar detectar expressões undefined ou nulas.
        // Por algum motivo o depurador do VSCode não funciona direito aqui
        // com breakpoint condicional.
        /* if (expressao === null || expressao === undefined) {
            console.log('Aqui');
        } */

        if ((expressao as any).hashArquivo >= 0 && (expressao as any).linha >= 0) {
            this.registrarExpressao?.((expressao as any).hashArquivo, (expressao as any).linha);
        }

        return expressao.aceitar(this);
    }

    /**
     * Execução da leitura de valores da entrada configurada no
     * início da aplicação.
     * @param expressao Expressão do tipo Leia
     * @returns Promise com o resultado da leitura.
     */
    async visitarExpressaoLeia(expressao: Leia): Promise<any> {
        const mensagem =
            expressao.argumentos && expressao.argumentos[0] ? expressao.argumentos[0].valor : '> ';
        return new Promise((resolucao) =>
            this.interfaceEntradaSaida.question(mensagem, (resposta: any) => {
                resolucao(resposta);
            })
        );
    }

    /**
     * Retira a interpolação de um texto.
     * @param {texto} texto O texto
     * @param {any[]} interpolacoes A lista de interpolações a serem resolvidas.
     * @returns O texto com o valor das variáveis.
     */
    protected retirarInterpolacao(
        texto: string,
        interpolacoes: { expressaoInterpolacao: string; valor: any }[]
    ): string {
        let textoFinal = texto;

        for (const elemento of interpolacoes) {
            let valor = elemento.valor;
            if (valor?.hasOwnProperty && valor.hasOwnProperty('valorRetornado')) {
                valor = valor.valorRetornado;
            }

            // O valor é interpolado exatamente como `escreva` o escreveria,
            // inclusive com as aspas que houver nele (issue #1509).
            const valorComoTexto =
                typeof valor === 'string' ? valor : this.paraTexto(this.resolverValor(valor));
            // Função de substituição, para que `$` no valor não seja interpretado.
            textoFinal = textoFinal.replace(
                '${' + elemento.expressaoInterpolacao + '}',
                () => valorComoTexto
            );
        }

        return textoFinal;
    }

    /**
     * Resolve todas as interpolações em um texto.
     * @param {texto} textoOriginal O texto original com as variáveis interpoladas.
     * @returns Uma lista de variáveis interpoladas.
     */
    protected async resolverInterpolacoes(textoOriginal: string, linha: number): Promise<any[]> {
        const variaveis = textoOriginal.match(this.regexInterpolacao);

        if (!variaveis) {
            return [];
        }

        return await Promise.all(
            variaveis.map(async (s) => {
                const expressaoInterpolacao: string = s.replace(/[\$\{\}]*/gm, '');

                const microLexador = this.microLexador.mapear(expressaoInterpolacao);
                let declaracoes: any[] = [];
                try {
                    const resultadoMicroAvaliadorSintatico = this.microAvaliadorSintatico.analisar(
                        microLexador,
                        linha
                    );

                    for (const erro of resultadoMicroAvaliadorSintatico.erros) {
                        this.erros.push({
                            erroInterno: erro,
                            linha: erro.linha ?? linha,
                            hashArquivo: erro.hashArquivo ?? -1,
                        });
                    }

                    declaracoes = resultadoMicroAvaliadorSintatico.declaracoes;
                } catch (erroAvaliador: any) {
                    this.erros.push({
                        erroInterno: erroAvaliador,
                        linha: erroAvaliador.linha ?? linha,
                        hashArquivo: erroAvaliador.hashArquivo ?? -1,
                    });
                }

                let valor = declaracoes.length > 0 ? await this.avaliar(declaracoes[0]) : '';
                if (valor?.hasOwnProperty && valor.hasOwnProperty('valorRetornado')) {
                    valor = valor.valorRetornado;
                }

                // Qualquer que seja a forma da expressão (variável, chamada de
                // função ou de construtor), objetos usam o `paraTexto()` da classe
                // (issue #1509).
                const valorComoTexto = await this.paraTextoComMetodoDeClasse(this.resolverValor(valor));

                return { expressaoInterpolacao, valor: valorComoTexto };
            })
        );
    }

    visitarExpressaoLiteral(expressao: Literal): any {
        // `'a'`: um único caractere entre aspas simples (issue #1537).
        if (expressao.tipo === 'caractere' && typeof expressao.valor === 'string') {
            return new Caractere(expressao.valor);
        }

        if (this.regexInterpolacao.test(String(expressao.valor))) {
            const valorComoTexto = String(expressao.valor);
            return encadear(
                this.resolverInterpolacoes(valorComoTexto, expressao.linha),
                (interpolacoes) => this.retirarInterpolacao(valorComoTexto, interpolacoes)
            );
        }

        return expressao.valor;
    }

    /**
     * Avaliação de agrupamento. Se resultado da avaliação é uma declaração de
     * função (por exemplo, funções anônimas), a declaração é retornada. Este
     * retorno é utilizado, entre outros lugares, por `visitarExpressaoDeChamada`.
     * @param {Agrupamento} expressao O construto de agrupamento.
     * @returns O resultado da avaliação.
     * @see this.visitarExpressaoDeChamada
     */
    visitarExpressaoAgrupamento(expressao: Agrupamento): any {
        return encadear(this.avaliar(expressao.expressao), (avaliacaoAgrupamento) => {
            if (avaliacaoAgrupamento !== null && avaliacaoAgrupamento.declaracao) {
                return avaliacaoAgrupamento.declaracao;
            }

            return avaliacaoAgrupamento;
        });
    }

    eVerdadeiro(objeto: any): boolean {
        if (objeto === null || objeto === undefined) return false;
        if (typeof objeto === tipoDeDadosPrimitivos.BOOLEANO) return Boolean(objeto);
        if (typeof objeto === tipoDeDadosPrimitivos.NUMERO || typeof objeto === 'bigint') {
            return Boolean(objeto);
        }
        if (objeto.hasOwnProperty('valor')) {
            return Boolean(objeto.valor);
        }

        return true;
    }

    protected verificarOperandoNumero(operador: SimboloInterface, operando: any): void {
        if (
            typeof operando === tipoDeDadosPrimitivos.NUMERO ||
            operando.tipo === tipoDeDadosDelegua.NUMERO
        )
            return;
        throw new ErroEmTempoDeExecucao(
            operador,
            'Operando precisa ser um número.',
            Number(operador.linha)
        );
    }

    /**
     * Atribui `valor` de volta ao operando de um unário de incremento/decremento
     * (`++operando` / `operando++` / `--operando` / `operando--`).
     * Suporta variáveis simples e elementos de vetor/dicionário acessados por índice
     * (ex.: `x[0]++`). Outros tipos de operando (literais, chamadas, etc.) apenas
     * devolvem o valor, sem persistir a mudança em lugar nenhum.
     * @param operando O construto à esquerda/direita do operador de incremento/decremento.
     * @param valor O novo valor a ser armazenado.
     * @returns {any} O próprio `valor`, possivelmente encadeado numa `Promise`.
     */
    protected atribuirValorAoOperandoUnario(operando: ConstrutoInterface, valor: any): any {
        if (operando instanceof Variavel) {
            this.pilhaEscoposExecucao.atribuirVariavel(operando.simbolo, valor);
            return valor;
        }

        if (operando instanceof AcessoIndiceVariavel) {
            return encadear(this.avaliar(operando.entidadeChamada), (entidadeBruta) => {
                const entidade = this.resolverValor(entidadeBruta);

                return encadear(this.avaliar(operando.indice), (indiceBruto) => {
                    let indice = this.resolverValor(indiceBruto);

                    if (Array.isArray(entidade)) {
                        if (indice < 0 && entidade.length !== 0) {
                            while (indice < 0) {
                                indice += entidade.length;
                            }
                        }

                        entidade[indice] = valor;
                    } else if (entidade && typeof entidade === 'object') {
                        entidade[indice] = valor;
                    }

                    return valor;
                });
            });
        }

        return valor;
    }

    /**
     * Operações aritméticas unárias (`-x`, `+x`, `++`, `--`) com nulo são erros,
     * como as operações binárias com nulo (issues #1511 e #1506).
     * @param {Unario} expressao A expressão unária.
     * @param {unknown} valor O valor resolvido do operando.
     */
    protected verificarOperandoNuloUnario(expressao: Unario, valor: unknown): void {
        if (valor === null || valor === undefined) {
            throw new ErroEmTempoDeExecucao(
                expressao.operador,
                `Operando nulo em operação aritmética '${expressao.operador.lexema}'.`,
                expressao.linha
            );
        }
    }

    /**
     * Se atribuições compostas e incrementos em elementos (`v[i] += x`, `v[i]++`)
     * leem o elemento por `lerElementoPorIndice`, avaliando o objeto e o índice uma
     * única vez (issue #1501). Interpretadores que têm a própria leitura por índice
     * (`visitarExpressaoAcessoIndiceVariavel`) mantêm a avaliação anterior.
     * @returns {boolean} Se a leitura única está disponível.
     */
    protected usaLeituraUnicaDeElemento(): boolean {
        return false;
    }

    /**
     * Incremento ou decremento de elemento (`v[i]++`): o objeto e o índice são
     * avaliados uma única vez, para a leitura e para a escrita (issue #1501).
     * Elementos de tuplas não podem ser modificados.
     */
    protected async incrementarOuDecrementarElemento(
        expressao: Unario,
        acesso: AcessoIndiceVariavel
    ): Promise<unknown> {
        const objetoAvaliado = await this.avaliar(acesso.entidadeChamada);
        const indice = this.resolverValor(await this.avaliar(acesso.indice));
        const objeto = this.resolverValor(objetoAvaliado);
        if (ehTupla(objeto)) {
            throw new ErroEmTempoDeExecucao(
                expressao.operador,
                'Não é possível modificar uma tupla. As tuplas são estruturas de dados imutáveis.',
                expressao.linha
            );
        }

        const valorAtual = this.resolverValor(await this.lerElementoPorIndice(objetoAvaliado, indice, acesso));
        const novoValor = this.calcularIncrementoOuDecremento(expressao, valorAtual);

        let indiceEscrita = indice;
        if (Array.isArray(objeto) && typeof indice === 'number' && indice < 0) {
            indiceEscrita = indice + objeto.length;
        }

        if (objeto !== null && typeof objeto === 'object') {
            objeto[indiceEscrita] = novoValor;
        }

        return expressao.incidenciaOperador === 'ANTES' ? novoValor : valorAtual;
    }

    /**
     * Incremento ou decremento de propriedade (`p.n++`): o novo valor é gravado
     * na propriedade (issue #1501).
     */
    protected async incrementarOuDecrementarPropriedade(
        expressao: Unario,
        objetoConstruto: ConstrutoInterface,
        simboloPropriedade: SimboloInterface
    ): Promise<unknown> {
        const valorAtual = this.resolverValor(await this.avaliar(expressao.operando));
        const novoValor = this.calcularIncrementoOuDecremento(expressao, valorAtual);
        const objeto = this.resolverValor(await this.avaliar(objetoConstruto));
        await this.definirPropriedadeObjeto(objeto, simboloPropriedade, novoValor);
        return expressao.incidenciaOperador === 'ANTES' ? novoValor : valorAtual;
    }

    /**
     * Calcula o valor incrementado ou decrementado, com as verificações de nulo e de texto.
     */
    protected calcularIncrementoOuDecremento(expressao: Unario, valor: number): number {
        this.verificarOperandoNuloUnario(expressao, valor);
        if (typeof valor === 'string') {
            throw new ErroEmTempoDeExecucao(
                expressao.operador,
                `Operador '${expressao.operador.lexema}' não pode ser aplicado a um texto.`,
                expressao.linha
            );
        }

        return expressao.operador.tipo === tiposDeSimbolos.INCREMENTAR ? valor + 1 : valor - 1;
    }

    visitarExpressaoUnaria(expressao: Unario): any {
        if (
            expressao.operador.tipo === tiposDeSimbolos.INCREMENTAR ||
            expressao.operador.tipo === tiposDeSimbolos.DECREMENTAR
        ) {
            const operando = expressao.operando;
            if (operando instanceof AcessoIndiceVariavel && this.usaLeituraUnicaDeElemento()) {
                return this.incrementarOuDecrementarElemento(expressao, operando);
            }

            if (operando instanceof AcessoMetodoOuPropriedade) {
                return this.incrementarOuDecrementarPropriedade(expressao, operando.objeto, operando.simbolo);
            }

            if (operando instanceof AcessoPropriedade) {
                return this.incrementarOuDecrementarPropriedade(
                    expressao,
                    operando.objeto,
                    new Simbolo(
                        tiposDeSimbolos.IDENTIFICADOR,
                        operando.nomePropriedade,
                        null,
                        operando.linha,
                        operando.hashArquivo
                    )
                );
            }
        }

        return encadear(this.avaliar(expressao.operando), (operando) => {
            let valor: any = this.resolverValor(operando);

            switch (expressao.operador.tipo) {
                case tiposDeSimbolos.ADICAO:
                    this.verificarOperandoNuloUnario(expressao, valor);
                    this.verificarOperandoNumero(expressao.operador, valor);
                    return +valor;
                case tiposDeSimbolos.SUBTRACAO:
                    this.verificarOperandoNuloUnario(expressao, valor);
                    this.verificarOperandoNumero(expressao.operador, valor);
                    return -valor;
                case tiposDeSimbolos.NEGACAO:
                case tiposDeSimbolos.NAO:
                    return !this.eVerdadeiro(valor);
                case tiposDeSimbolos.BIT_NOT:
                    if (typeof valor === 'bigint') {
                        return ~valor;
                    }
                    this.verificarOperandoNumero(expressao.operador, valor);
                    return ~Number(valor);
                // Para incrementar e decrementar, primeiro precisamos saber se o operador
                // veio antes do literal ou variável.
                // Se veio antes e o operando é uma variável, precisamos incrementar/decrementar,
                // armazenar o valor da variável pra só então devolver o valor.
                case tiposDeSimbolos.INCREMENTAR:
                    this.verificarOperandoNuloUnario(expressao, valor);
                    if (typeof valor === 'string') {
                        throw new ErroEmTempoDeExecucao(
                            expressao.operador,
                            `Operador '${expressao.operador.lexema}' não pode ser aplicado a um texto.`,
                            expressao.linha
                        );
                    }

                    if (expressao.incidenciaOperador === 'ANTES') {
                        return this.atribuirValorAoOperandoUnario(expressao.operando, valor + 1);
                    }

                    const valorAnteriorIncremento = valor;
                    return encadear(
                        this.atribuirValorAoOperandoUnario(expressao.operando, valor + 1),
                        () => valorAnteriorIncremento
                    );
                case tiposDeSimbolos.DECREMENTAR:
                    this.verificarOperandoNuloUnario(expressao, valor);
                    if (typeof valor === 'string') {
                        throw new ErroEmTempoDeExecucao(
                            expressao.operador,
                            `Operador '${expressao.operador.lexema}' não pode ser aplicado a um texto.`,
                            expressao.linha
                        );
                    }

                    if (expressao.incidenciaOperador === 'ANTES') {
                        return this.atribuirValorAoOperandoUnario(expressao.operando, valor - 1);
                    }

                    const valorAnteriorDecremento = valor;
                    return encadear(
                        this.atribuirValorAoOperandoUnario(expressao.operando, valor - 1),
                        () => valorAnteriorDecremento
                    );
            }

            return null;
        });
    }

    /**
     * Formata uma saída de acordo com o número e espaços e casas decimais solicitados.
     * @param declaracao A declaração de formatação de escrita.
     * @returns {string} A saída formatada como texto e os respectivos parâmetros aplicados.
     */
    async visitarExpressaoFormatacaoEscrita(declaracao: FormatacaoEscrita): Promise<string> {
        let resultado = '';
        const conteudo: VariavelInterface | any = await this.avaliar(declaracao.expressao);

        const valorConteudo: any = this.resolverValor(conteudo);

        const tipoConteudo: string = conteudo.hasOwnProperty('tipo')
            ? conteudo.tipo
            : typeof conteudo;

        resultado = valorConteudo;
        if (
            [tipoDeDadosDelegua.NUMERO, tipoDeDadosPrimitivos.NUMERO].includes(tipoConteudo) &&
            declaracao.casasDecimais > 0
        ) {
            resultado = valorConteudo.toLocaleString('pt', {
                maximumFractionDigits: declaracao.casasDecimais,
            });
        }

        if (declaracao.espacos > 0) {
            resultado += ' '.repeat(declaracao.espacos);
        }

        return resultado;
    }

    /**
     * Lógica para verificação de valores iguais, para Delégua e alguns dialetos.
     * @param esquerda Uma variável.
     * @param direita Outra variável.
     * @returns Verdadeiro se são iguais. Falso em caso contrário.
     */
    eIgual(esquerdaOriginal: VariavelInterface | any, direitaOriginal: VariavelInterface | any): boolean {
        // Um caractere é igual ao texto de mesma letra: `'a' == "a"` (issue #1537).
        const esquerda: VariavelInterface | any = caractereParaTexto(esquerdaOriginal);
        const direita: VariavelInterface | any = caractereParaTexto(direitaOriginal);
        if (esquerda === null && direita === null) return true;
        if (esquerda === null) return false;

        // Handle BigInt/Number comparison
        if (typeof esquerda === 'bigint' && typeof direita === 'number') {
            return esquerda == BigInt(direita);
        }
        if (typeof esquerda === 'number' && typeof direita === 'bigint') {
            return BigInt(esquerda) == direita;
        }

        // Tuplas são valores imutáveis: duas tuplas são iguais quando têm os
        // mesmos elementos, na mesma ordem (issue #1510).
        if (ehTupla(esquerda) && ehTupla(direita)) {
            const elementosEsquerda = elementosDaTupla(esquerda);
            const elementosDireita = elementosDaTupla(direita);
            return (
                elementosEsquerda.length === elementosDireita.length &&
                elementosEsquerda.every((elemento, indice) =>
                    this.eIgual(
                        this.resolverValor(elemento),
                        this.resolverValor(elementosDireita[indice])
                    )
                )
            );
        }

        // Nomes de tipos devolvidos por `tipo de` são acentuados (ex.: 'lógico'),
        // mas também podem ser escritos sem acento (ex.: 'logico').
        if (typeof esquerda === 'string' && typeof direita === 'string' && esquerda !== direita) {
            return this.normalizarNomeTipo(esquerda) === this.normalizarNomeTipo(direita);
        }

        return esquerda === direita;
    }

    /**
     * Grafias sem acento de nomes de tipos de Delégua.
     */
    protected static readonly grafiasNomesTipos: { [nomeAcentuado: string]: string } = {
        dicionário: 'dicionario',
        função: 'funcao',
        lógico: 'logico',
        método: 'metodo',
        módulo: 'modulo',
        número: 'numero',
    };

    /**
     * Normaliza um nome de tipo acentuado para a grafia sem acento.
     * Textos que não são nomes de tipos são devolvidos sem alteração.
     * @param texto O texto a normalizar.
     * @returns O texto normalizado.
     */
    protected normalizarNomeTipo(texto: string): string {
        return InterpretadorBase.grafiasNomesTipos[texto] ?? texto;
    }

    /**
     * Verifica se operandos são números, que podem ser tanto variáveis puras do JavaScript
     * (neste caso, `number`), ou podem ser variáveis de Delégua com inferência (`VariavelInterface`).
     * @param operador O símbolo do operador.
     * @param direita O operando direito.
     * @param esquerda O operando esquerdo.
     * @returns Se ambos os operandos são números ou não.
     */
    protected verificarOperandosNumeros(
        operador: SimboloInterface,
        esquerda: VariavelInterface | any,
        direita: VariavelInterface | any
    ): void {
        const tipoDireita: string = direita.tipo
            ? direita.tipo
            : typeof direita === tipoDeDadosPrimitivos.NUMERO
              ? tipoDeDadosDelegua.NUMERO
              : typeof direita === 'bigint'
                ? tipoDeDadosDelegua.LONGO
                : String(NaN);

        const tipoEsquerda: string = esquerda.tipo
            ? esquerda.tipo
            : typeof esquerda === tipoDeDadosPrimitivos.NUMERO
              ? tipoDeDadosDelegua.NUMERO
              : typeof esquerda === 'bigint'
                ? tipoDeDadosDelegua.LONGO
                : String(NaN);

        if (this.tiposNumericos.includes(tipoDireita) && this.tiposNumericos.includes(tipoEsquerda))
            return;
        if (this.tiposNumericos.includes(tipoEsquerda) && tipoDireita === 'qualquer') return;
        if (this.tiposNumericos.includes(tipoDireita) && tipoEsquerda === 'qualquer') return;
        if (this.tiposNumericos.includes(tipoEsquerda) && tipoDireita === 'nulo') return;
        if (this.tiposNumericos.includes(tipoDireita) && tipoEsquerda === 'nulo') return;

        // A inferência estática de tipos (feita em tempo de análise sintática) é otimista e pode
        // marcar variáveis como `qualquer` quando não consegue deduzir o tipo real (por exemplo,
        // resultado de operação bit a bit ou acesso a índice de vetor com parâmetro sem tipo
        // explícito). Se os dois operandos não bateram nas checagens de tipo acima, mas os
        // valores em tempo de execução são efetivamente números, a operação é válida.
        const valorEsquerda = esquerda && esquerda.hasOwnProperty('valor') ? esquerda.valor : esquerda;
        const valorDireita = direita && direita.hasOwnProperty('valor') ? direita.valor : direita;
        if (
            (typeof valorEsquerda === 'number' || typeof valorEsquerda === 'bigint') &&
            (typeof valorDireita === 'number' || typeof valorDireita === 'bigint')
        ) {
            return;
        }

        throw new ErroEmTempoDeExecucao(
            operador,
            'Operadores precisam ser números.',
            operador.linha
        );
    }

    private converterParaBigInt(valor: any): bigint {
        return typeof valor === 'bigint' ? valor : BigInt(Math.floor(Number(valor)));
    }

    /**
     * Operações aritméticas com um operando nulo são erros, independentemente do
     * tipo inferido das variáveis envolvidas (issue #1511). A exceção é a
     * concatenação de texto com `+`, como em `"valor: " + nulo`. Comparações
     * de ordem (`<`, `<=`, `>`, `>=`) com nulo também são erros (issue #1506).
     * @param {Binario} expressao A expressão binária.
     * @param {unknown} valorEsquerdo O valor resolvido do lado esquerdo.
     * @param {unknown} valorDireito O valor resolvido do lado direito.
     */
    protected verificarOperandoNuloAritmetico(
        expressao: Binario,
        valorEsquerdo: unknown,
        valorDireito: unknown
    ): void {
        const algumNulo =
            valorEsquerdo === null ||
            valorEsquerdo === undefined ||
            valorDireito === null ||
            valorDireito === undefined;
        if (!algumNulo) {
            return;
        }

        switch (expressao.operador.tipo) {
            case tiposDeSimbolos.ADICAO:
            case tiposDeSimbolos.MAIS_IGUAL:
                if (typeof valorEsquerdo === 'string' || typeof valorDireito === 'string') {
                    return;
                }
                break;
            case tiposDeSimbolos.SUBTRACAO:
            case tiposDeSimbolos.MENOS_IGUAL:
            case tiposDeSimbolos.MULTIPLICACAO:
            case tiposDeSimbolos.MULTIPLICACAO_IGUAL:
            case tiposDeSimbolos.DIVISAO:
            case tiposDeSimbolos.DIVISAO_IGUAL:
            case tiposDeSimbolos.DIVISAO_INTEIRA:
            case tiposDeSimbolos.DIVISAO_INTEIRA_IGUAL:
            case tiposDeSimbolos.MODULO:
            case tiposDeSimbolos.MODULO_IGUAL:
            case tiposDeSimbolos.EXPONENCIACAO:
            case tiposDeSimbolos.EXPONENCIACAO_IGUAL:
                break;
            // Comparações de ordem com nulo também são erros (issue #1506).
            case tiposDeSimbolos.MAIOR:
            case tiposDeSimbolos.MAIOR_IGUAL:
            case tiposDeSimbolos.MENOR:
            case tiposDeSimbolos.MENOR_IGUAL:
                throw new ErroEmTempoDeExecucao(
                    expressao.operador,
                    `Operando nulo em comparação '${expressao.operador.lexema}'.`,
                    expressao.linha
                );
            default:
                return;
        }

        throw new ErroEmTempoDeExecucao(
            expressao.operador,
            `Operando nulo em operação aritmética '${expressao.operador.lexema}'.`,
            expressao.linha
        );
    }

    visitarExpressaoBinaria(expressao: Binario): any {
        return encadear(this.avaliar(expressao.esquerda), (esquerda: VariavelInterface | any) =>
            encadear(this.avaliar(expressao.direita), (direita: VariavelInterface | any) =>
                this.operarBinario(expressao, esquerda, direita)
            )
        );
    }

    /**
     * Um caractere é tratado como um texto de uma letra em operações (issue #1537).
     * Aceita tanto o valor quanto o registro de uma variável (`VariavelInterface`).
     * @param {VariavelInterface | unknown} operando O operando.
     * @returns {VariavelInterface | unknown} O operando, com o caractere convertido para texto.
     */
    protected caractereComoTexto(operando: VariavelInterface | unknown): VariavelInterface | unknown {
        if (operando instanceof Caractere) {
            return operando.conteudo;
        }

        if (
            operando !== null &&
            typeof operando === 'object' &&
            Object.prototype.hasOwnProperty.call(operando, 'valor') &&
            (operando as VariavelInterface).valor instanceof Caractere
        ) {
            const variavel = operando as VariavelInterface;
            return { ...variavel, valor: (variavel.valor as Caractere).conteudo, tipo: 'texto' };
        }

        return operando;
    }

    /**
     * Executa a operação binária depois de os dois lados terem sido avaliados. Também usado pelo
     * interpretador com depuração, que pode pausar entre a avaliação de um lado e do outro.
     * @param {Binario} expressao A expressão binária.
     * @param esquerda O lado esquerdo, já avaliado.
     * @param direita O lado direito, já avaliado.
     * @returns O resultado da operação.
     */
    operarBinario(
        expressao: Binario,
        esquerdaOriginal: VariavelInterface | any,
        direitaOriginal: VariavelInterface | any
    ): any {
        // Em operações, um caractere se comporta como um texto de uma letra (issue #1537).
        const esquerda: VariavelInterface | any = this.caractereComoTexto(esquerdaOriginal);
        const direita: VariavelInterface | any = this.caractereComoTexto(direitaOriginal);
        const valorEsquerdo: any = this.resolverValor(esquerda);
        const valorDireito: any = this.resolverValor(direita);

        // Verificar sobrecarga de operador: se o operando esquerdo é uma instância de classe,
        // procurar método `operador<símbolo>` (ex: `operador+`, `operador==`).
        if (valorEsquerdo instanceof ObjetoDeleguaClasse) {
            const nomeOperador = 'operador' + expressao.operador.lexema;
            const metodoOperador = valorEsquerdo.classe.encontrarMetodo(nomeOperador);
            if (metodoOperador) {
                const metodoASerChamado = metodoOperador.funcaoPorMetodoDeClasse(valorEsquerdo);
                const argumentoOperador: VariavelInterface | any =
                    direita && Object.prototype.hasOwnProperty.call(direita, 'tipo')
                        ? (direita as VariavelInterface)
                        : {
                              tipo: inferirTipoVariavel(valorDireito),
                              valor: valorDireito,
                              imutavel: false,
                          };
                return metodoASerChamado.chamar(this, [
                    { nome: null, valor: argumentoOperador },
                ]);
            }
        }

        const tipoEsquerdo: string = esquerda?.hasOwnProperty('tipo')
            ? esquerda.tipo
            : inferirTipoVariavel(esquerda);
        const tipoDireito: string = direita?.hasOwnProperty('tipo')
            ? direita.tipo
            : inferirTipoVariavel(direita);

        this.verificarOperandoNuloAritmetico(expressao, valorEsquerdo, valorDireito);

        switch (expressao.operador.tipo) {
            case tiposDeSimbolos.EXPONENCIACAO:
            case tiposDeSimbolos.EXPONENCIACAO_IGUAL:
                this.verificarOperandosNumeros(expressao.operador, esquerda, direita);
                // Auto-promove para BigInt se qualquer operando for BigInt
                if (typeof valorEsquerdo === 'bigint' || typeof valorDireito === 'bigint') {
                    return (
                        this.converterParaBigInt(valorEsquerdo) **
                        this.converterParaBigInt(valorDireito)
                    );
                }

                const resultadoExponenciacao = Math.pow(valorEsquerdo, valorDireito);
                return resultadoExponenciacao;

            case tiposDeSimbolos.MAIOR:
                if (
                    typeof valorEsquerdo === 'string' &&
                    typeof valorDireito === 'string'
                ) {
                    return valorEsquerdo > valorDireito;
                }

                this.verificarOperandosNumeros(
                    expressao.operador,
                    esquerda,
                    direita
                );

                return Number(valorEsquerdo) > Number(valorDireito);

            case tiposDeSimbolos.MAIOR_IGUAL:
                if (
                    typeof valorEsquerdo === 'string' &&
                    typeof valorDireito === 'string'
                ) {
                    return valorEsquerdo >= valorDireito;
                }

                this.verificarOperandosNumeros(
                    expressao.operador,
                    esquerda,
                    direita
                );

                return Number(valorEsquerdo) >= Number(valorDireito);

            case tiposDeSimbolos.MENOR:
                if (
                    typeof valorEsquerdo === 'string' &&
                    typeof valorDireito === 'string'
                ) {
                    return valorEsquerdo < valorDireito;
                }

                this.verificarOperandosNumeros(
                    expressao.operador,
                    esquerda,
                    direita
                );

                return Number(valorEsquerdo) < Number(valorDireito);

            case tiposDeSimbolos.MENOR_IGUAL:
                if (
                    typeof valorEsquerdo === 'string' &&
                    typeof valorDireito === 'string'
                ) {
                    return valorEsquerdo <= valorDireito;
                }

                this.verificarOperandosNumeros(
                    expressao.operador,
                    esquerda,
                    direita
                );

                return Number(valorEsquerdo) <= Number(valorDireito);

            case tiposDeSimbolos.SUBTRACAO:
            case tiposDeSimbolos.MENOS_IGUAL:
                this.verificarOperandosNumeros(expressao.operador, esquerda, direita);
                // Auto-promove para BigInt se qualquer operando for BigInt
                if (typeof valorEsquerdo === 'bigint' || typeof valorDireito === 'bigint') {
                    return (
                        this.converterParaBigInt(valorEsquerdo) -
                        this.converterParaBigInt(valorDireito)
                    );
                }
                return Number(valorEsquerdo) - Number(valorDireito);

            case tiposDeSimbolos.ADICAO:
            case tiposDeSimbolos.MAIS_IGUAL:
                // Texto concatenado a objeto de classe: o objeto é convertido pelo
                // `paraTexto()` da classe, se existir (issue #1509).
                if (
                    (typeof valorEsquerdo === 'string' && valorDireito instanceof ObjetoDeleguaClasse) ||
                    (valorEsquerdo instanceof ObjetoDeleguaClasse && typeof valorDireito === 'string')
                ) {
                    return encadear(this.paraTextoComMetodoDeClasse(valorEsquerdo), (textoEsquerdo: string) =>
                        encadear(
                            this.paraTextoComMetodoDeClasse(valorDireito),
                            (textoDireito: string) => textoEsquerdo + textoDireito
                        )
                    );
                }

                // Se ambos os operandos são vetores, concatená-los
                if (Array.isArray(valorEsquerdo) && Array.isArray(valorDireito)) {
                    return valorEsquerdo.concat(valorDireito);
                }

                // Se ambos os operandos são dicionários, mescla-os.
                // Em caso de chaves duplicadas, valores à direita sobrescrevem os da esquerda.
                if (
                    valorEsquerdo &&
                    valorDireito &&
                    !Array.isArray(valorEsquerdo) &&
                    !Array.isArray(valorDireito) &&
                    valorEsquerdo.constructor === Object &&
                    valorDireito.constructor === Object
                ) {
                    return Object.assign({}, valorEsquerdo, valorDireito);
                }

                // Auto-promove para BigInt se qualquer operando for BigInt
                if (typeof valorEsquerdo === 'bigint' || typeof valorDireito === 'bigint') {
                    const valorResolvidoEsquerdo =
                        typeof valorEsquerdo === 'bigint'
                            ? valorEsquerdo
                            : BigInt(Math.floor(Number(valorEsquerdo)));
                    const valorResolvidoDireito =
                        typeof valorDireito === 'bigint'
                            ? valorDireito
                            : BigInt(Math.floor(Number(valorDireito)));
                    return valorResolvidoEsquerdo + valorResolvidoDireito;
                }

                if (
                    this.tiposNumericos.includes(tipoEsquerdo) &&
                    this.tiposNumericos.includes(tipoDireito)
                ) {
                    return Number(valorEsquerdo) + Number(valorDireito);
                }

                if (valorEsquerdo === null || valorDireito === null) {
                    return this.paraTexto(valorEsquerdo) + this.paraTexto(valorDireito);
                }

                // Para tipos 'qualquer', delegamos ao operador nativo do JavaScript,
                // que resolve concatenação ou soma dependendo dos valores em tempo de execução.
                if (tipoEsquerdo === 'qualquer' || tipoDireito === 'qualquer') {
                    return valorEsquerdo + valorDireito;
                }

                return this.paraTexto(valorEsquerdo) + this.paraTexto(valorDireito);

            case tiposDeSimbolos.DIVISAO:
            case tiposDeSimbolos.DIVISAO_IGUAL:
                this.verificarOperandosNumeros(expressao.operador, esquerda, direita);

                if (this.lancarErroPorDivisaoPorZero && Number(valorDireito) === 0) {
                    throw new ErroEmTempoDeExecucao(
                        expressao.operador,
                        'Divisão por zero não é permitida.',
                        expressao.operador.linha
                    );
                }

                // SEMPRE retorna Number para precisão decimal (preferência do usuário)
                // Mesmo se operandos forem BigInt, converte para Number
                return Number(valorEsquerdo) / Number(valorDireito);

            case tiposDeSimbolos.DIVISAO_INTEIRA:
            case tiposDeSimbolos.DIVISAO_INTEIRA_IGUAL:
                this.verificarOperandosNumeros(expressao.operador, esquerda, direita);

                if (
                    (this.lancarErroPorDivisaoPorZero && Number(valorDireito) === 0) ||
                    ehDivisaoDeLongoPorZero(valorEsquerdo, valorDireito)
                ) {
                    throw new ErroEmTempoDeExecucao(
                        expressao.operador,
                        'Divisão por zero não é permitida.',
                        expressao.operador.linha
                    );
                }

                return divisaoInteira(valorEsquerdo, valorDireito);

            case tiposDeSimbolos.MULTIPLICACAO:
            case tiposDeSimbolos.MULTIPLICACAO_IGUAL:
                // Auto-promove para BigInt se qualquer operando for BigInt (e não for texto)
                if (
                    (typeof valorEsquerdo === 'bigint' || typeof valorDireito === 'bigint') &&
                    tipoEsquerdo !== tipoDeDadosDelegua.TEXTO &&
                    tipoDireito !== tipoDeDadosDelegua.TEXTO
                ) {
                    const valorResolvidoEsquerdo =
                        typeof valorEsquerdo === 'bigint'
                            ? valorEsquerdo
                            : BigInt(Math.floor(Number(valorEsquerdo)));
                    const valorResolvidoDireito =
                        typeof valorDireito === 'bigint'
                            ? valorDireito
                            : BigInt(Math.floor(Number(valorDireito)));
                    return valorResolvidoEsquerdo * valorResolvidoDireito;
                }

                if (
                    tipoEsquerdo === tipoDeDadosDelegua.TEXTO ||
                    tipoDireito === tipoDeDadosDelegua.TEXTO
                ) {
                    // Sem ambos os valores resolvem como texto, multiplica normal.
                    // Se apenas um resolve como texto, o outro repete o
                    // texto n vezes, sendo n o valor do outro.
                    if (
                        tipoEsquerdo === tipoDeDadosDelegua.TEXTO &&
                        tipoDireito === tipoDeDadosDelegua.TEXTO
                    ) {
                        throw new ErroEmTempoDeExecucao(
                            expressao.operador,
                            'Não é possível multiplicar dois textos.',
                            expressao.linha
                        );
                    }

                    const valorTexto =
                        tipoEsquerdo === tipoDeDadosDelegua.TEXTO ? valorEsquerdo : valorDireito;
                    const valorQuantidade =
                        tipoEsquerdo === tipoDeDadosDelegua.TEXTO ? valorDireito : valorEsquerdo;

                    if (typeof valorQuantidade !== 'number') {
                        throw new ErroEmTempoDeExecucao(
                            expressao.operador,
                            'Para multiplicar um texto, o outro operando deve ser um número.',
                            expressao.linha
                        );
                    }

                    const textoParaNumero = Number(valorTexto);
                    if (!isNaN(textoParaNumero)) {
                        return textoParaNumero * valorQuantidade;
                    }

                    if (!Number.isInteger(valorQuantidade)) {
                        throw new ErroEmTempoDeExecucao(
                            expressao.operador,
                            'A multiplicação de texto exige um número inteiro.',
                            expressao.linha
                        );
                    }

                    if (valorQuantidade < 0) {
                        throw new ErroEmTempoDeExecucao(
                            expressao.operador,
                            'Não é possível multiplicar texto por número negativo.',
                            expressao.linha
                        );
                    }

                    return valorTexto.repeat(valorQuantidade);
                }

                return Number(valorEsquerdo) * Number(valorDireito);

            case tiposDeSimbolos.MODULO:
            case tiposDeSimbolos.MODULO_IGUAL:
                // Se o operando esquerdo é uma string, usar formatação de string
                if (
                    tipoEsquerdo === tipoDeDadosDelegua.TEXTO ||
                    typeof valorEsquerdo === 'string'
                ) {
                    return this.formatarStringComOperadorPorcentagem(
                        String(valorEsquerdo),
                        direita, // Passar 'direita' ao invés de 'valorDireito' para preservar arrays de tuplas
                        expressao.operador
                    );
                }

                // Caso contrário, operação matemática normal
                this.verificarOperandosNumeros(expressao.operador, esquerda, direita);

                if (ehDivisaoDeLongoPorZero(valorEsquerdo, valorDireito)) {
                    throw new ErroEmTempoDeExecucao(
                        expressao.operador,
                        'Divisão por zero não é permitida.',
                        expressao.operador.linha
                    );
                }

                return resto(valorEsquerdo, valorDireito);

            case tiposDeSimbolos.BIT_AND:
                if (typeof valorEsquerdo === 'boolean' && typeof valorDireito === 'boolean') {
                    return valorEsquerdo && valorDireito;
                }

                this.verificarOperandosNumeros(expressao.operador, esquerda, direita);
                // Auto-promove para BigInt se qualquer operando for BigInt
                if (typeof valorEsquerdo === 'bigint' || typeof valorDireito === 'bigint') {
                    return (
                        this.converterParaBigInt(valorEsquerdo) &
                        this.converterParaBigInt(valorDireito)
                    );
                }
                return Number(valorEsquerdo) & Number(valorDireito);

            case tiposDeSimbolos.CIRCUMFLEXO:
                if (typeof valorEsquerdo === 'boolean' && typeof valorDireito === 'boolean') {
                    return valorEsquerdo !== valorDireito;
                }

                this.verificarOperandosNumeros(expressao.operador, esquerda, direita);
                // Auto-promove para BigInt se qualquer operando for BigInt
                if (typeof valorEsquerdo === 'bigint' || typeof valorDireito === 'bigint') {
                    return (
                        this.converterParaBigInt(valorEsquerdo) ^
                        this.converterParaBigInt(valorDireito)
                    );
                }
                return Number(valorEsquerdo) ^ Number(valorDireito);

            case tiposDeSimbolos.BIT_OR:
                if (typeof valorEsquerdo === 'boolean' && typeof valorDireito === 'boolean') {
                    return valorEsquerdo || valorDireito;
                }

                this.verificarOperandosNumeros(expressao.operador, esquerda, direita);
                // Auto-promove para BigInt se qualquer operando for BigInt
                if (typeof valorEsquerdo === 'bigint' || typeof valorDireito === 'bigint') {
                    return (
                        this.converterParaBigInt(valorEsquerdo) |
                        this.converterParaBigInt(valorDireito)
                    );
                }
                return Number(valorEsquerdo) | Number(valorDireito);

            case tiposDeSimbolos.MENOR_MENOR:
                this.verificarOperandosNumeros(expressao.operador, esquerda, direita);
                // Auto-promove para BigInt (interno para longo) se qualquer operando for BigInt ou se deslocamento >= 32
                if (
                    typeof valorEsquerdo === 'bigint' ||
                    typeof valorDireito === 'bigint' ||
                    Number(valorDireito) >= 32
                ) {
                    return (
                        this.converterParaBigInt(valorEsquerdo) <<
                        this.converterParaBigInt(valorDireito)
                    );
                }
                return Number(valorEsquerdo) << Number(valorDireito);

            case tiposDeSimbolos.MAIOR_MAIOR:
                this.verificarOperandosNumeros(expressao.operador, esquerda, direita);
                // Auto-promove para BigInt (interno para longo) se qualquer operando for BigInt ou se deslocamento >= 32
                if (
                    typeof valorEsquerdo === 'bigint' ||
                    typeof valorDireito === 'bigint' ||
                    Number(valorDireito) >= 32
                ) {
                    return (
                        this.converterParaBigInt(valorEsquerdo) >>
                        this.converterParaBigInt(valorDireito)
                    );
                }
                return Number(valorEsquerdo) >> Number(valorDireito);

            case tiposDeSimbolos.DIFERENTE:
                return !this.eIgual(valorEsquerdo, valorDireito);

            case tiposDeSimbolos.IGUAL_IGUAL:
                return this.eIgual(valorEsquerdo, valorDireito);
        }
    }

    /**
     * Faz a chamada do método de uma primitiva (por exemplo, número, texto, etc.) com seus
     * respectivos argumentos.
     * @param {Chamada} expressao A expressão de chamada.
     * @param {MetodoPrimitiva} metodoPrimitivaChamado O método da primitiva chamado.
     * @returns O resultado da chamada do método da primitiva.
     */
    protected async chamarMetodoPrimitiva(
        expressao: Chamada,
        metodoPrimitivaChamado: MetodoPrimitiva
    ): Promise<any> {
        const definicao = this.obterDefinicaoPrimitiva(metodoPrimitivaChamado);
        if (
            definicao &&
            !definicao.variadico &&
            expressao.argumentos.length > definicao.argumentos.length
        ) {
            const quantidadeEsperada = definicao.argumentos.length;
            return Promise.reject(
                new ErroEmTempoDeExecucao(
                    (expressao as any).parentese,
                    `O método '${metodoPrimitivaChamado.nomeMetodo}' aceita no máximo ` +
                        `${quantidadeEsperada} argumento(s), mas recebeu ${expressao.argumentos.length}.`,
                    expressao.linha
                )
            );
        }

        const argumentosResolvidos: any[] = [];

        for (const argumento of expressao.argumentos) {
            const valorResolvido: any = await this.avaliar(argumento);
            argumentosResolvidos.push(this.resolverValor(valorResolvido));
        }

        return await metodoPrimitivaChamado.chamar(this, argumentosResolvidos);
    }

    /**
     * Obtém a definição de um método de primitiva do núcleo (texto, vetor, número,
     * dicionário ou tupla). A identificação é feita pela própria implementação,
     * de modo que métodos de primitivas de dialetos, que não estão nessas tabelas,
     * não são verificados.
     * @param {MetodoPrimitiva} metodoPrimitiva O método da primitiva.
     * @returns {PrimitivaInterface | undefined} A definição, se encontrada.
     */
    protected obterDefinicaoPrimitiva(
        metodoPrimitiva: MetodoPrimitiva
    ): PrimitivaInterface | undefined {
        const tabelas: { [nome: string]: PrimitivaInterface }[] = [
            primitivasTexto,
            primitivasVetor,
            primitivasNumero,
            primitivasDicionario,
            primitivasTupla,
        ];

        for (const tabela of tabelas) {
            if (!Object.prototype.hasOwnProperty.call(tabela, metodoPrimitiva.nomeMetodo)) {
                continue;
            }

            const definicao = tabela[metodoPrimitiva.nomeMetodo];
            if (definicao.implementacao === metodoPrimitiva.metodo) {
                return definicao;
            }
        }

        return undefined;
    }

    protected async resolverArgumentosChamada(expressao: Chamada): Promise<ArgumentoInterface[]> {
        const argumentos: ArgumentoInterface[] = [];
        for (let i = 0; i < expressao.argumentos.length; i++) {
            const variavelArgumento = expressao.argumentos[i];
            const nomeArgumento = variavelArgumento.hasOwnProperty('simbolo')
                ? (variavelArgumento as Variavel).simbolo.lexema
                : undefined;

            let valor = await this.avaliar(variavelArgumento);

            argumentos.push({
                nome: nomeArgumento ?? null,
                valor,
            });
        }

        return argumentos;
    }

    /**
     * Executa uma chamada de função, método ou classe.
     * @param expressao A expressão chamada.
     * @returns O resultado da chamada.
     */
    async visitarExpressaoDeChamada(expressao: Chamada): Promise<any> {
        try {
            let variavelEntidadeChamada: VariavelInterface | any = await this
                .avaliar(expressao.entidadeChamada);

            if (
                variavelEntidadeChamada === null ||
                variavelEntidadeChamada === undefined
            ) {
                return Promise.reject(
                    new ErroEmTempoDeExecucao(
                        (expressao as any).parentese,
                        'Chamada de função ou método inexistente: ' +
                            this.nomeEntidadeChamada(expressao.entidadeChamada),
                        expressao.linha
                    )
                );
            }

            if (
                Object.prototype.hasOwnProperty.call(
                    variavelEntidadeChamada, 'valorRetornado'
                )
            ) {
                variavelEntidadeChamada = variavelEntidadeChamada.valorRetornado;
            }

            let entidadeChamada = this.resolverValor(variavelEntidadeChamada);

            // Funções anônimas
            if (entidadeChamada instanceof FuncaoConstruto) {
                entidadeChamada = new DeleguaFuncao(null, entidadeChamada).capturarEscopo(
                    this.pilhaEscoposExecucao
                );
            }

            if (entidadeChamada instanceof DeleguaModulo) {
                return Promise.reject(
                    new ErroEmTempoDeExecucao(
                        (expressao as any).parentese,
                        'Entidade chamada é um módulo de Delégua. Provavelmente você quer chamar um de seus componentes?',
                        expressao.linha
                    )
                );
            }

            if (entidadeChamada instanceof MetodoPrimitiva) {
                return await this.chamarMetodoPrimitiva(
                    expressao,
                    entidadeChamada
                );
            }

            const argumentos: ArgumentoInterface[] = await this
                .resolverArgumentosChamada(expressao);
            const aridade = entidadeChamada.aridade
                ? entidadeChamada.aridade()
                : entidadeChamada.length;

            // Completar os argumentos não preenchidos com valores indefinidos.
            // Para métodos polimórficos e classes com construtores polimórficos,
            // a quantidade original de argumentos é necessária para o despacho
            // correto da sobrecarga.
            const ehPolimorfico =
                entidadeChamada instanceof MetodoPolimorfico ||
                (entidadeChamada instanceof DescritorTipoClasse &&
                    entidadeChamada.encontrarMetodo('construtor') instanceof MetodoPolimorfico);

            if (
                entidadeChamada instanceof DeleguaFuncao && entidadeChamada.declaracao
            ) {
                // Pega os parâmetros da declaração e filtra apenas os obrigatórios
                // (ignora os que têm valor padrão ou são rest parameters)
                const parametros = entidadeChamada.declaracao.parametros || [];
                const parametrosObrigatorios = parametros.filter(
                    (p) => !p.valorPadrao && p.abrangencia !== 'multiplo'
                ).length;

                if (argumentos.length < parametrosObrigatorios) {
                    const nomeFuncao = entidadeChamada.nome || 'anônima';

                    return Promise.reject(
                        new ErroEmTempoDeExecucao(
                            (expressao as any).parentese,
                            `A função '${nomeFuncao}' esperava no mínimo ${parametrosObrigatorios} argumento(s), mas recebeu ${argumentos.length}.`,
                            expressao.linha
                        )
                    );
                }
            }

            if (!ehPolimorfico && argumentos.length < aridade) {
                const diferenca = aridade - argumentos.length;
                for (let i = 0; i < diferenca; i++) {
                    argumentos.push({
                        nome: null,
                        valor: null,
                    });
                }
            }

            if (entidadeChamada instanceof FuncaoPadrao) {
                try {
                    // entidadeChamada pode ser Variavel, AcessoMetodo, ReferenciaFuncao, etc.
                    // Todos os construtos concretos que chegam aqui têm `simbolo: SimboloInterface`.
                    const simboloChamada = 'simbolo' in expressao.entidadeChamada
                        ? (expressao.entidadeChamada as { simbolo: SimboloInterface }).simbolo
                        : null;
                    return await entidadeChamada.chamar(
                        this,
                        argumentos.map((a) => a && this.resolverValor(a.valor)),
                        simboloChamada
                    );
                } catch (erro: any) {
                    this.registrarErro(erro, expressao.linha, expressao.hashArquivo);
                    return Promise.reject(erro);
                }
            }

            // Por algum motivo misterioso, `entidadeChamada instanceof Chamavel` dá `false` em Liquido,
            // mesmo que esteja tudo certo com `DeleguaFuncao`,
            // então precisamos testar o nome do construtor também.
            if (
                entidadeChamada instanceof Chamavel ||
                entidadeChamada.constructor === DeleguaFuncao ||
                entidadeChamada.constructor === MetodoPolimorfico
            ) {
                const retornoEntidadeChamada = await entidadeChamada.chamar(this, argumentos);
                // Desembrulha `RetornoQuebra` para que não se propague além da fronteira de chamada de função
                // para `executarUltimoEscopo`, o que interromperia o loop de execução externo.
                // `resolverValor` também resolve qualquer referência do montão enquanto o escopo ainda está vivo.
                if (retornoEntidadeChamada?.valorRetornado instanceof RetornoQuebra) {
                    return this.resolverValor(retornoEntidadeChamada.valorRetornado.valor);
                }
                
                return retornoEntidadeChamada;
            }

            // Chamadas a `super()`.
            // Basicamente, chamar o construtor da superclasse.
            if (expressao.entidadeChamada instanceof Super) {
                const descritorSuperclasse: DescritorTipoClasse =
                    variavelEntidadeChamada.classe.superClasse;
                const metodoConstrutor = descritorSuperclasse.encontrarMetodo('construtor') as
                    | MetodoPolimorfico
                    | DeleguaFuncao;
                const metodoVinculado = (metodoConstrutor as any).funcaoPorMetodoDeClasse(variavelEntidadeChamada);
                await metodoVinculado.chamar(this, argumentos);
                return null;
            }

            // A função chamada pode ser de uma biblioteca JavaScript.
            // Neste caso apenas testamos se o tipo é uma função.
            // Casos que passam aqui: chamadas a métodos de bibliotecas de Delégua.
            if (typeof entidadeChamada === tipoDeDadosPrimitivos.FUNCAO) {
                let objeto = null;
                if ((expressao.entidadeChamada as AcessoMetodo).objeto) {
                    objeto = await this.avaliar((expressao.entidadeChamada as AcessoMetodo).objeto);
                }
                return entidadeChamada.apply(this.resolverValor(objeto), argumentos);
            }

            return Promise.reject(
                new ErroEmTempoDeExecucao(
                    (expressao as any).parentese,
                    'Só pode chamar função ou classe.',
                    expressao.linha
                )
            );
        } catch (erro: any) {
            // O erro precisa ser propagado: assim, interrompe a execução e pode
            // ser capturado por `tente ... pegue`. Registrá-lo aqui e continuar
            // faria a execução seguir com um valor nulo.
            throw erro;
        }
    }

    /**
     * Registra um erro em tempo de execução, uma única vez.
     * Erros dentro de `tente` não são registrados, porque serão tratados por `pegue`
     * (ou registrados por um escopo externo, se nenhum `pegue` os tratar).
     * @param erro O erro.
     * @param linha A linha em que o erro ocorreu.
     * @param hashArquivo O hash do arquivo em que o erro ocorreu.
     * @param ehEscopoRaiz Se o registro ocorre no escopo raiz. Erros primitivos (ex.: textos),
     *                     que não podem ser marcados como registrados, só são registrados no escopo raiz.
     */
    registrarErro(erro: any, linha: number, hashArquivo: number, ehEscopoRaiz = false): void {
        if (this.emDeclaracaoTente) {
            return;
        }

        if (erro !== null && typeof erro === 'object') {
            if (this.errosRegistrados.has(erro)) {
                return;
            }
            this.errosRegistrados.add(erro);
        } else if (!ehEscopoRaiz) {
            return;
        }

        this.erros.push({
            erroInterno: erro,
            linha: linha,
            hashArquivo: hashArquivo,
        });
    }

    /**
     * Obtém um nome legível para a entidade de uma chamada, para mensagens de erro.
     * @param entidadeChamada A entidade chamada.
     * @returns O nome da função ou do método chamado.
     */
    protected nomeEntidadeChamada(entidadeChamada: ConstrutoInterface): string {
        const entidade = entidadeChamada as any;
        if (typeof entidade?.nomeMetodo === 'string') {
            return entidade.nomeMetodo;
        }

        if (entidade?.simbolo?.lexema) {
            return entidade.simbolo.lexema;
        }

        return entidadeChamada?.constructor?.name || String(entidadeChamada);
    }

    /** Gancho para linguagens definirem lógica de escopo (Pituguês LEGB) ou de memória (Delégua) */
    protected atribuirVariavel(
        alvoVariavel: Variavel,
        valorResolvido: any,
        indice: number
    ): void {
        this.pilhaEscoposExecucao.atribuirVariavel(
            alvoVariavel.simbolo,
            valorResolvido,
            indice
        );
    }

    /** Gancho para linguagens definirem como acessar propriedades de objetos */
    protected async definirPropriedadeObjeto(
        objeto: any,
        simbolo: SimboloInterface,
        valor: any
    ): Promise<void> {
        if (objeto instanceof ObjetoDeleguaClasse) {
            await objeto.definir(simbolo, valor, this);
        } else if (objeto !== null && objeto !== undefined) {
            objeto[simbolo.lexema] = valor;
        }
    }

    /**
     * Execução de uma expressão de atribuição.
     * @param expressao A expressão.
     * @returns O valor atribuído.
     */
    /**
     * Atribuição composta em elemento de variável (`v[i] += x`), com o objeto e o
     * índice avaliados uma única vez (issue #1501).
     */
    protected async atribuirCompostoEmElemento(
        expressao: Atribuir,
        alvo: Variavel,
        operacao: Binario
    ): Promise<unknown> {
        const acesso = operacao.esquerda as AcessoIndiceVariavel;
        const objeto = await this.avaliar(acesso.entidadeChamada);
        const indice = this.resolverValor(await this.avaliar(acesso.indice));
        const valor = await this.operarCompostoSobreElemento(operacao, acesso, objeto, indice);
        this.atribuirVariavel(alvo, valor, indice);
        return valor;
    }

    visitarExpressaoDeAtribuicao(expressao: Atribuir): any {
        // Atribuição composta em elemento (`v[p()] += 10`): o índice é avaliado
        // uma única vez, para a leitura e para a escrita (issue #1501).
        if (
            this.usaLeituraUnicaDeElemento() &&
            expressao.simboloOperador &&
            expressao.indice &&
            expressao.alvo instanceof Variavel &&
            expressao.valor instanceof Binario &&
            expressao.valor.esquerda instanceof AcessoIndiceVariavel
        ) {
            return this.atribuirCompostoEmElemento(expressao, expressao.alvo, expressao.valor);
        }

        return encadear(this.avaliar(expressao.valor), (valorBruto) => {
            let valor = valorBruto;
            if (valor && valor.hasOwnProperty('valorRetornado')) {
                valor = valor.valorRetornado;
            }

            const valorResolvido = this.resolverValor(valor);

            const continuarComIndice = (indice: any): any => {
                switch (expressao.alvo.constructor) {
                    case AcessoMetodoOuPropriedade: {
                        const alvoPropriedade = expressao.alvo as AcessoMetodoOuPropriedade;
                        return encadear(this.avaliar(alvoPropriedade.objeto), (variavelObjeto) => {
                            const objeto = this.resolverValor(variavelObjeto);
                            return encadear(this.avaliar(expressao.valor), (valorProp) =>
                                encadear(
                                    this.definirPropriedadeObjeto(objeto, alvoPropriedade.simbolo, valorProp),
                                    () => valorResolvido
                                )
                            );
                        });
                    }

                    case Variavel: {
                        const alvoVariavel = expressao.alvo as Variavel;

                        const finalizarAtribuicaoVariavel = () => {
                            this.atribuirVariavel(alvoVariavel, valorResolvido, indice);
                            return valorResolvido;
                        };

                        if (expressao.simboloOperador) {
                            const valorAtual = this.resolverValor(
                                this.pilhaEscoposExecucao.obterValorVariavel(alvoVariavel.simbolo)
                            );

                            if (typeof valorAtual === 'string' || valorAtual instanceof Caractere) {
                                const continuarComValorDireito = (valorDireito: any) => {
                                    if (expressao.simboloOperador.tipo === tiposDeSimbolos.MAIS_IGUAL) {
                                        if (typeof valorDireito !== 'string' && !(valorDireito instanceof Caractere)) {
                                            throw new ErroEmTempoDeExecucao(
                                                expressao.simboloOperador,
                                                `Operador '+=' não pode concatenar texto com ${typeof valorDireito}. Use conversão explícita.`,
                                                expressao.linha
                                            );
                                        }
                                    } else if (
                                        [tiposDeSimbolos.MENOS_IGUAL,
                                         tiposDeSimbolos.MULTIPLICACAO_IGUAL,
                                         tiposDeSimbolos.DIVISAO_IGUAL,
                                         tiposDeSimbolos.MODULO_IGUAL,
                                         tiposDeSimbolos.EXPONENCIACAO_IGUAL]
                                        .includes(expressao.simboloOperador.tipo)
                                    ) {
                                        throw new ErroEmTempoDeExecucao(
                                            expressao.simboloOperador,
                                            `Operador '${expressao.simboloOperador.lexema}' não pode ser aplicado a um texto.`,
                                            expressao.linha
                                        );
                                    }

                                    return finalizarAtribuicaoVariavel();
                                };

                                if (expressao.valor instanceof Binario) {
                                    return encadear(this.avaliar(expressao.valor.direita), (direitaBruta) =>
                                        continuarComValorDireito(this.resolverValor(direitaBruta))
                                    );
                                }

                                return continuarComValorDireito(valorResolvido);
                            }
                        }

                        return finalizarAtribuicaoVariavel();
                    }

                    default:
                        throw new ErroEmTempoDeExecucao(
                            expressao.simboloOperador,
                            "Alvo da atribuição inválido. O lado esquerdo de uma atribuição deve ser uma variável, propriedade ou índice."
                        );
                }
            };

            if (expressao.indice) {
                return encadear(this.avaliar(expressao.indice), (indiceBruto) =>
                    continuarComIndice(this.resolverValor(indiceBruto))
                );
            }

            return continuarComIndice(null);
        });
    }

    /**
     * Atribuição múltipla, como em `a, b = 10, 20`. É simultânea: todos os
     * valores são avaliados antes de qualquer variável receber valor, então
     * `a, b = b, a` troca os valores (issue #1508).
     * @param {AtribuicaoMultipla} expressao A atribuição múltipla.
     * @returns {Promise<unknown[]>} Os valores atribuídos.
     */
    async visitarExpressaoAtribuicaoMultipla(expressao: AtribuicaoMultipla): Promise<unknown[]> {
        const valores: unknown[] = [];
        for (const construtoValor of expressao.valores) {
            let valor = await this.avaliar(construtoValor);
            if (valor && valor.hasOwnProperty('valorRetornado')) {
                valor = valor.valorRetornado;
            }

            valores.push(this.resolverValor(valor));
        }

        for (const [indice, alvo] of expressao.alvos.entries()) {
            this.atribuirVariavel(alvo, valores[indice], null);
        }

        return valores;
    }

    protected procurarVariavel(simbolo: SimboloInterface): any {
        return this.pilhaEscoposExecucao.obterValorVariavel(simbolo);
    }

    visitarExpressaoDeVariavel(expressao: Variavel): any {
        return this.procurarVariavel(expressao.simbolo);
    }

    visitarDeclaracaoDeExpressao(declaracao: Expressao): any {
        return this.avaliar(declaracao.expressao);
    }

    protected logicaContemOuEm(esquerda: any, direita: any, expressao: Logico) {
        const valorEsquerdoResolvido = this.resolverValor(esquerda);
        const valorDireitoResolvido = this.resolverValor(direita);
        if (Array.isArray(valorDireitoResolvido)) {
            // Usa a igualdade de Delégua, para que `'a' em ["a"]` seja verdadeiro (issue #1537).
            const avaliacao = valorDireitoResolvido.some((elemento: unknown) =>
                this.eIgual(this.resolverValor(elemento), valorEsquerdoResolvido)
            );
            return expressao.negado ? !avaliacao : avaliacao;
        }

        if (typeof valorDireitoResolvido === tipoDeDadosPrimitivos.TEXTO) {
            const avaliacao = valorDireitoResolvido.includes(caractereParaTexto(valorEsquerdoResolvido));
            return expressao.negado ? !avaliacao : avaliacao;
        }

        if (valorDireitoResolvido !== null && typeof valorDireitoResolvido === 'object') {
            const avaliacao = caractereParaTexto(valorEsquerdoResolvido) in valorDireitoResolvido;
            return expressao.negado ? !avaliacao : avaliacao;
        }

        throw new ErroEmTempoDeExecucao(
            esquerda,
            `Tipo de chamada inválida com '${expressao.operador.tipo}'.`,
            expressao.linha
        );
    }

    visitarExpressaoLogica(expressao: Logico): any {
        return encadear(this.avaliar(expressao.esquerda), (esquerda) => {
            if ([tiposDeSimbolos.EM, tiposDeSimbolos.CONTEM].includes(expressao.operador.tipo)) {
                return encadear(this.avaliar(expressao.direita), (direita) => {
                    // `3 em lista` é igual a `lista contém 3`.
                    // Portanto, precisamos inverter os operandos de acordo com a
                    // palavra reservada usada.
                    switch (expressao.operador.tipo) {
                        case tiposDeSimbolos.EM:
                            return this.logicaContemOuEm(esquerda, direita, expressao);
                        case tiposDeSimbolos.CONTEM:
                            return this.logicaContemOuEm(direita, esquerda, expressao);
                    }
                });
            }

            // E/OU como bitwise quando ambos operandos são numéricos
            if ([tiposDeSimbolos.E, tiposDeSimbolos.OU].includes(expressao.operador.tipo)) {
                const valorEsquerdo = this.resolverValor(esquerda);
                if (typeof valorEsquerdo === 'number' || typeof valorEsquerdo === 'bigint') {
                    return encadear(this.avaliar(expressao.direita), (direita) => {
                        const valorDireito = this.resolverValor(direita);

                        if (typeof valorDireito === 'number' || typeof valorDireito === 'bigint') {
                            if (typeof valorEsquerdo === 'bigint' || typeof valorDireito === 'bigint') {
                                const esq =
                                    typeof valorEsquerdo === 'bigint'
                                        ? valorEsquerdo
                                        : BigInt(Math.floor(Number(valorEsquerdo)));
                                const dir =
                                    typeof valorDireito === 'bigint'
                                        ? valorDireito
                                        : BigInt(Math.floor(Number(valorDireito)));
                                return expressao.operador.tipo === tiposDeSimbolos.E
                                    ? esq & dir
                                    : esq | dir;
                            }

                            return expressao.operador.tipo === tiposDeSimbolos.E
                                ? Number(valorEsquerdo) & Number(valorDireito)
                                : Number(valorEsquerdo) | Number(valorDireito);
                        }

                        // Demais casos sem diferença de tipos
                        if (expressao.operador.tipo === tiposDeSimbolos.OU) {
                            if (this.eVerdadeiro(esquerda)) return esquerda;
                            return direita;
                        }

                        if (expressao.operador.tipo === tiposDeSimbolos.E) {
                            if (!this.eVerdadeiro(esquerda)) return esquerda;
                            return direita;
                        }
                    });
                }
            }

            // se um estado for verdadeiro, retorna verdadeiro
            if (expressao.operador.tipo === tiposDeSimbolos.OU) {
                if (this.eVerdadeiro(esquerda)) return esquerda;
            }

            // se um estado for falso, retorna falso
            if (expressao.operador.tipo === tiposDeSimbolos.E) {
                if (!this.eVerdadeiro(esquerda)) return esquerda;
            }

            return this.avaliar(expressao.direita);
        });
    }

    async visitarDeclaracaoPara(declaracao: Para): Promise<any> {
        // Com declaração múltipla, como em `para (var i, j = 0, 10; ...)`,
        // o inicializador é uma lista, e todas as declarações são executadas (issue #1508).
        const declaracoesInicializador = Array.isArray(declaracao.inicializador)
            ? declaracao.inicializador
            : [declaracao.inicializador];

        for (const declaracaoInicializador of declaracoesInicializador) {
            if (declaracaoInicializador !== null && declaracaoInicializador !== undefined) {
                await this.avaliar(declaracaoInicializador);
            }
        }

        let retornoExecucao: ResultadoParcialInterpretadorInterface | undefined | null = undefined;
        let iteracoes = 0;
        while (!(retornoExecucao && retornoExecucao.valorRetornado instanceof Quebra)) {
            if (
                declaracao.condicao !== null &&
                !this.eVerdadeiro(await this.avaliar(declaracao.condicao))
            ) {
                break;
            }

            this.registrarRamo?.(declaracao.hashArquivo, declaracao.linha, 'iteracao');
            try {
                await this.cederControle(++iteracoes);
                retornoExecucao = await this.executar(declaracao.corpo);
                if (retornoExecucao && retornoExecucao.valorRetornado instanceof SustarQuebra) {
                    return null;
                }

                if (retornoExecucao && retornoExecucao.valorRetornado instanceof ContinuarQuebra) {
                    retornoExecucao = undefined;
                }
            } catch (erro: any) {
                this.registrarErro(erro, declaracao.linha, declaracao.hashArquivo);
                return Promise.reject(erro);
            }

            if (declaracao.incrementar) {
                await this.avaliar(declaracao.incrementar);
            }
        }

        return retornoExecucao;
    }

    /**
     * Lógica de `para cada`, usada por Delégua, Pituguês, e Tenda.
     * @param {ParaCada} declaracao A declaração de `para cada` a ser executada.
     * @returns {Promise<any>} O resultado da execução da declaração.
     */
    /**
     * Ponto de extensão para o depurador: indica que um laço deve ser interrompido
     * (por exemplo, quando um ponto de parada foi ativado dentro do seu corpo).
     * Fora do depurador, laços nunca são interrompidos por este motivo.
     * @param _escoposAntes O número de escopos da pilha no início da execução do laço.
     */
    protected deveInterromperLacoParaDepuracao(_escoposAntes: number): boolean {
        return false;
    }

    async visitarDeclaracaoParaCada(declaracao: ParaCada): Promise<any> {
        let retornoExecucao: ResultadoParcialInterpretadorInterface | undefined | null = undefined;
        // Posição atual precisa ser reiniciada, pois pode estar dentro de outro
        // laço de repetição. A exceção é a retomada pelo depurador depois de um
        // ponto de parada dentro do corpo: nesse caso, o laço continua de onde parou.
        if ((declaracao as any).retomarDepuracao === true) {
            (declaracao as any).retomarDepuracao = false;
        } else {
            declaracao.posicaoAtual = 0;
        }
        const vetorResolvido = await this.avaliar(declaracao.vetorOuDicionario);
        let valorVetorResolvido: any = this.resolverValor(vetorResolvido);

        // Se até aqui vetor resolvido é um dicionário, converte dicionário
        // para vetor de pares. A verificação é feita pelo valor, e não pelo tipo
        // inferido pelo avaliador sintático (issue #1511).
        if (ehDicionario(valorVetorResolvido)) {
            valorVetorResolvido = paresDoDicionario(
                valorVetorResolvido,
                declaracao.hashArquivo,
                declaracao.linha
            );
        }

        // Tuplas são percorridas elemento a elemento (issue #1510).
        if (ehTupla(valorVetorResolvido)) {
            valorVetorResolvido = elementosDaTupla(valorVetorResolvido);
        }

        if (!Array.isArray(valorVetorResolvido)) {
            return Promise.reject(
                "Variável ou literal provida em instrução 'para cada' não é um vetor."
            );
        }

        let iteracoes = 0;
        const escoposAntes = this.pilhaEscoposExecucao.elementos();
        while (
            !obterQuebra(retornoExecucao) &&
            declaracao.posicaoAtual < valorVetorResolvido.length &&
            !this.deveInterromperLacoParaDepuracao(escoposAntes)
        ) {
            this.registrarRamo?.(declaracao.hashArquivo, declaracao.linha, 'iteracao');
            try {
                await this.cederControle(++iteracoes);
                if (declaracao.variavelIteracao instanceof Variavel) {
                    this.pilhaEscoposExecucao.definirVariavel(
                        declaracao.variavelIteracao.simbolo.lexema,
                        valorVetorResolvido[declaracao.posicaoAtual]
                    );
                }

                if (declaracao.variavelIteracao instanceof Dupla) {
                    const [valorPrimeiro, valorSegundo] = elementosDoPar(
                        valorVetorResolvido[declaracao.posicaoAtual]
                    );

                    // Os nomes das variáveis vêm diretamente dos Literais do AST (não precisam ser avaliados).
                    const nomePrimeiro = (declaracao.variavelIteracao.primeiro as Literal).valor?.toString() ?? '';
                    const nomeSegundo = (declaracao.variavelIteracao.segundo as Literal).valor?.toString() ?? '';

                    this.pilhaEscoposExecucao.definirVariavel(
                        nomePrimeiro,
                        this.resolverValor(valorPrimeiro)
                    );

                    this.pilhaEscoposExecucao.definirVariavel(
                        nomeSegundo,
                        this.resolverValor(valorSegundo)
                    );
                }

                retornoExecucao = await this.executar(declaracao.corpo);
                if (obterQuebra(retornoExecucao) instanceof SustarQuebra) {
                    return null;
                }

                if (obterQuebra(retornoExecucao) instanceof ContinuarQuebra) {
                    retornoExecucao = undefined;
                }

                declaracao.posicaoAtual++;
            } catch (erro: any) {
                this.registrarErro(erro, declaracao.linha, declaracao.hashArquivo);
                return Promise.reject(erro);
            }
        }

        return retornoExecucao;
    }

    /**
     * Executa uma expressão Se, que tem uma condição, pode ter um bloco
     * Senão, e múltiplos blocos Senão-se.
     * @param declaracao A declaração Se.
     * @returns O resultado da avaliação do bloco cuja condição é verdadeira.
     */
    visitarDeclaracaoSe(declaracao: Se): any {
        const declaracaoCaminhosSeSenao = declaracao.caminhosSeSenao || [];

        const proximoCaminhoSeSenao = (i: number): any => {
            if (i >= declaracaoCaminhosSeSenao.length) {
                if (declaracao.caminhoSenao) {
                    this.registrarRamo?.(declaracao.hashArquivo, declaracao.linha, 'senao');
                    return this.executar(declaracao.caminhoSenao);
                }
                this.registrarRamo?.(declaracao.hashArquivo, declaracao.linha, 'falso');
                return null;
            }

            const atual = declaracaoCaminhosSeSenao[i];
            return encadear(this.avaliar(atual.condicao), (condicaoAtual: any) => {
                if (this.eVerdadeiro(condicaoAtual)) {
                    this.registrarRamo?.(declaracao.hashArquivo, declaracao.linha, 'verdadeiro');
                    return this.executar(atual.caminho);
                }
                return proximoCaminhoSeSenao(i + 1);
            });
        };

        return encadear(this.avaliar(declaracao.condicao), (avaliacaoCondicaoSe: any) => {
            if (this.eVerdadeiro(avaliacaoCondicaoSe)) {
                this.registrarRamo?.(declaracao.hashArquivo, declaracao.linha, 'verdadeiro');
                return this.executar(declaracao.caminhoEntao);
            }

            return proximoCaminhoSeSenao(0);
        });
    }

    async visitarDeclaracaoEnquanto(declaracao: Enquanto): Promise<any> {
        let retornoExecucao: ResultadoParcialInterpretadorInterface | undefined | null = undefined;
        let iteracoes = 0;
        while (
            !(retornoExecucao && retornoExecucao.valorRetornado instanceof Quebra) &&
            this.eVerdadeiro(await this.avaliar(declaracao.condicao))
        ) {
            this.registrarRamo?.(declaracao.hashArquivo, declaracao.linha, 'iteracao');
            try {
                await this.cederControle(++iteracoes);
                retornoExecucao = await this.executar(declaracao.corpo);
                if (retornoExecucao && retornoExecucao.valorRetornado instanceof SustarQuebra) {
                    return null;
                }

                if (retornoExecucao && retornoExecucao.valorRetornado instanceof ContinuarQuebra) {
                    retornoExecucao = undefined;
                }
            } catch (erro: any) {
                this.registrarErro(erro, declaracao.linha, declaracao.hashArquivo);
                return Promise.reject(erro);
            }
        }

        return retornoExecucao;
    }

    async visitarDeclaracaoEscolha(declaracao: Escolha): Promise<any> {
        try {
            const condicaoEscolha = await this.avaliar(
                declaracao.identificadorOuLiteral
            );
            const valorCondicaoEscolha = this.resolverValor(condicaoEscolha);
            const caminhos = declaracao.caminhos;
            const caminhoPadrao = declaracao.caminhoPadrao;

            for (const caminho of caminhos) {
                for (const condicao of caminho.condicoes) {
                    // O valor de cada `caso` também é resolvido, para que variáveis
                    // e constantes casem pelo valor (issue #1504).
                    const condicaoAvaliada = this.resolverValor(await this.avaliar(condicao));

                    // Um caractere casa com o texto de mesma letra (issue #1537).
                    if (caractereParaTexto(condicaoAvaliada) === caractereParaTexto(valorCondicaoEscolha)) {
                        return await this.executarBloco(caminho.declaracoes);
                    }
                }
            }

            if (caminhoPadrao !== null) {
                this.registrarRamo?.(
                    declaracao.hashArquivo,
                    declaracao.linha,
                    'caso-padrao'
                );

                return await this.executarBloco(caminhoPadrao.declaracoes);
            }
        } catch (erro: any) {
            this.registrarErro(erro, declaracao.linha, declaracao.hashArquivo);

            throw erro;
        }
    }

    async visitarDeclaracaoFazer(declaracao: Fazer): Promise<any> {
        let retornoExecucao: ResultadoParcialInterpretadorInterface | undefined | null = undefined;
        let iteracoes = 0;
        do {
            this.registrarRamo?.(declaracao.hashArquivo, declaracao.linha, 'iteracao');
            try {
                await this.cederControle(++iteracoes);
                retornoExecucao = await this.executar(declaracao.caminhoFazer);
                if (retornoExecucao && retornoExecucao.valorRetornado instanceof SustarQuebra) {
                    return undefined;
                }

                if (retornoExecucao && retornoExecucao.valorRetornado instanceof ContinuarQuebra) {
                    retornoExecucao = undefined;
                }
            } catch (erro: any) {
                this.registrarErro(erro, declaracao.linha, declaracao.hashArquivo);
                return Promise.reject(erro);
            }
        } while (
            !(retornoExecucao && retornoExecucao.valorRetornado instanceof Quebra) &&
            this.eVerdadeiro(await this.avaliar(declaracao.condicaoEnquanto))
        );
    }

    private ehInstanciaDe(objeto: ObjetoDeleguaClasse, nomeTipo: string): boolean {
        return objeto.classe.orem.some((d) => d.simboloOriginal?.lexema === nomeTipo);
    }

    /**
     * Erros que não vêm de `falhar` (por exemplo, acesso a propriedade de valor nulo,
     * índice fora do intervalo ou erros de bibliotecas em JavaScript) não carregam
     * um objeto Delégua. Para que `pegue (erro)` possa ler `erro.mensagem`, eles
     * são envelopados em uma instância de `Excecao`.
     */
    private obterExcecaoDelegua(erro: any): ObjetoDeleguaClasse | null {
        if (erro?.valorDelegua) {
            return erro.valorDelegua;
        }

        if (erro === null || erro === undefined) {
            return null;
        }

        let mensagem: string;
        if (typeof erro === 'string') {
            mensagem = erro;
        } else if (typeof erro.mensagem === 'string') {
            mensagem = erro.mensagem;
        } else if (typeof erro.message === 'string') {
            mensagem = erro.message;
        } else {
            mensagem = String(erro);
        }

        const objetoDelegua = new ObjetoDeleguaClasse(EXCECAO_BASE);
        objetoDelegua.propriedades['mensagem'] = mensagem;
        return objetoDelegua;
    }

    private async executarBlocoPegue(
        blocos: BlocoPegue[],
        erro: any,
        emDeclaracaoTenteAnterior: boolean = false
    ): Promise<any> {
        const objetoDelegua: ObjetoDeleguaClasse | null = this.obterExcecaoDelegua(erro);
        for (const bloco of blocos) {
            const corresponde =
                !bloco.tipoExcecao ||
                (objetoDelegua !== null &&
                    this.ehInstanciaDe(objetoDelegua, bloco.tipoExcecao.lexema));

            if (!corresponde) continue;

            // O bloco `pegue` está fora do seu `tente`, mas pode estar dentro de outro.
            this.emDeclaracaoTente = emDeclaracaoTenteAnterior;

            if (bloco.parametro) {
                const ambiente = new EspacoMemoria();
                ambiente.valores[bloco.parametro.lexema] = {
                    valor: objetoDelegua,
                    tipo: 'qualquer',
                    imutavel: false,
                };
                return await this.executarBloco(bloco.corpo, ambiente);
            }

            return await this.executarBloco(bloco.corpo);
        }

        throw erro;
    }

    /**
     * Avalia o valor de um `retorna` pendente, antes da execução de `finalmente`, que pode
     * reatribuir a variável retornada.
     * @param resultado O resultado da execução de um bloco.
     * @returns O mesmo resultado, com o valor do retorno já resolvido.
     */
    resolverRetornoPendente(resultado: any): any {
        const quebra = obterQuebra(resultado);
        if (quebra instanceof RetornoQuebra) {
            quebra.valor = this.resolverValor(quebra.valor);
        }
        return resultado;
    }

    /**
     * Interpretação de uma declaração `tente`.
     *
     * `finalmente` executa em todas as saídas. Um `retorna`, `sustar` ou `continua` pendente só é
     * substituído por outro, ou por uma exceção, do próprio `finalmente`.
     * @param declaracao O objeto da declaração.
     */
    async visitarDeclaracaoTente(declaracao: Tente): Promise<any> {
        let valorRetorno: any;
        let sucessoNoTente = false;
        let erroPendente: { erro: any } | undefined = undefined;
        const emDeclaracaoTenteAnterior = this.emDeclaracaoTente;

        try {
            this.emDeclaracaoTente = true;

            try {
                valorRetorno = await this.executarBloco(
                    declaracao.caminhoTente
                );
                sucessoNoTente = true;
            } catch (erro: any) {
                if (declaracao.caminhoPegue.length > 0) {
                    valorRetorno = await this.executarBlocoPegue(
                        declaracao.caminhoPegue,
                        erro,
                        emDeclaracaoTenteAnterior
                    );
                } else throw erro;
            }

            if (sucessoNoTente && declaracao.caminhoSenao && !obterQuebra(valorRetorno)) {
                valorRetorno = await this.executarBloco(
                    declaracao.caminhoSenao
                );
            }
        } catch (erro: any) {
            erroPendente = { erro };
        } finally {
            this.emDeclaracaoTente = emDeclaracaoTenteAnterior;
        }

        if (declaracao.caminhoFinalmente) {
            this.resolverRetornoPendente(valorRetorno);
            const retornoFinalmente = await this.executarBloco(declaracao.caminhoFinalmente);

            if (obterQuebra(retornoFinalmente)) {
                if (erroPendente) {
                    // A exceção foi descartada, mas o `pegue` em que ocorreu pode tê-la registrado.
                    const erroDescartado = erroPendente.erro;
                    this.erros = this.erros.filter((e_) => e_.erroInterno !== erroDescartado);
                }
                return retornoFinalmente;
            }

            if (!obterQuebra(valorRetorno)) {
                valorRetorno = retornoFinalmente;
            }
        }

        if (erroPendente) throw erroPendente.erro;
        return valorRetorno;
    }

    async visitarDeclaracaoImportar(declaracao: Importar): Promise<DeleguaModulo> {
        return Promise.reject('Importação de arquivos não suportada por Interpretador Base.');
    }

    protected async avaliarArgumentosEscreva(argumentos: ConstrutoInterface[]): Promise<string> {
        const textos: string[] = [];

        for (const argumento of argumentos) {
            let resultadoAvaliacao = await this.avaliar(argumento);
            if (
                resultadoAvaliacao &&
                resultadoAvaliacao.hasOwnProperty &&
                resultadoAvaliacao.hasOwnProperty('valorRetornado')
            ) {
                resultadoAvaliacao = resultadoAvaliacao.valorRetornado;
            }

            const valor = this.resolverValor(resultadoAvaliacao);

            textos.push(await this.paraTextoComMetodoDeClasse(valor));
        }

        // Os argumentos são separados por um espaço. Espaços no fim do
        // último argumento são preservados (issue #1509).
        return textos.join(' ');
    }

    /**
     * Converte um valor para texto. Para objetos de classes de Delégua, usa o
     * método `paraTexto()` da classe, se existir.
     * @param valor O valor já resolvido.
     * @returns A representação do valor como texto.
     */
    protected async paraTextoComMetodoDeClasse(valor: unknown): Promise<string> {
        return await paraTextoComMetodoDeClasse(this, valor);
    }

    /**
     * Execução de uma escrita na saída padrão, sem quebras de linha.
     * Implementada para alguns dialetos, como VisuAlg.
     * @param declaracao A declaração.
     * @returns Sempre nulo, por convenção de visita.
     */
    async visitarDeclaracaoEscrevaMesmaLinha(declaracao: EscrevaMesmaLinha): Promise<any> {
        try {
            const formatoTexto: string = await this.avaliarArgumentosEscreva(declaracao.argumentos);
            this.funcaoDeRetornoMesmaLinha?.(formatoTexto);
            return null;
        } catch (erro: any) {
            this.registrarErro(erro, declaracao.linha, declaracao.hashArquivo);
            return Promise.reject(erro);
        }
    }

    /**
     * Execução de uma escrita na saída configurada, que pode ser `console` (padrão) ou
     * alguma função para escrever numa página Web.
     * @param declaracao A declaração.
     * @returns Sempre nulo, por convenção de visita.
     */
    async visitarDeclaracaoEscreva(declaracao: Escreva): Promise<any> {
        try {
            const formatoTexto: string = await this.avaliarArgumentosEscreva(declaracao.argumentos);
            this.funcaoDeRetorno?.(formatoTexto);
            return null;
        } catch (erro: any) {
            this.registrarErro(erro, declaracao.linha, declaracao.hashArquivo);
            return Promise.reject(erro);
        }
    }

    /**
     * Empilha declarações na pilha de escopos de execução, cria um novo ambiente e
     * executa as declarações empilhadas.
     * Se o retorno do último bloco foi uma exceção (normalmente um erro em tempo de execução),
     * atira a exceção daqui.
     * Isso é usado, por exemplo, em blocos tente ... pegue ... finalmente.
     * @param declaracoes Um vetor de declaracoes a ser executado.
     * @param ambiente O ambiente de execução quando houver, como parâmetros, argumentos, etc.
     */
    executarBloco(declaracoes: Declaracao[], ambiente?: EspacoMemoria): any {
        const escopoExecucao: EscopoExecucaoInterface = {
            declaracoes: declaracoes,
            declaracaoAtual: 0,
            espacoMemoria: ambiente || new EspacoMemoria(),
            finalizado: false,
            tipo: 'outro',
            emLacoRepeticao: false,
        };
        this.pilhaEscoposExecucao.empilhar(escopoExecucao);
        return encadear(this.executarUltimoEscopo(), (retornoUltimoEscopo: any) => {
            if (retornoUltimoEscopo instanceof ErroEmTempoDeExecucao) {
                return Promise.reject(retornoUltimoEscopo);
            }
            return retornoUltimoEscopo;
        });
    }

    visitarExpressaoBloco(declaracao: Bloco): any {
        return this.executarBloco(declaracao.declaracoes);
    }

    avaliacaoDeclaracaoVarOuConst(declaracao: Const | ConstMultiplo | Var | VarMultiplo): any {
        if (declaracao.inicializador == null) {
            if (
                declaracao instanceof Var &&
                declaracao.tipoExplicito &&
                ehTipoEscalarNaoAnulavel(declaracao.tipo)
            ) {
                return valorPadraoParaTipo(declaracao.tipo);
            }
            return null;
        }

        return encadear(this.avaliar(declaracao.inicializador), (valorOuOutraVariavel: any) => {
            if (valorOuOutraVariavel !== null && valorOuOutraVariavel !== undefined) {
                return this.resolverValor(valorOuOutraVariavel);
            }
            return null;
        });
    }

    /**
     * Executa expressão de definição de constante.
     * @param declaracao A declaração `Const`.
     * @returns Um descritor de informações importantes para o retorno externo.
     */
    visitarDeclaracaoConst(declaracao: Const): any {
        return encadear(this.avaliacaoDeclaracaoVarOuConst(declaracao), (valorFinal: any) => {
            this.verificarTipoCompostoDeclarado(
                declaracao.simbolo,
                declaracao.tipo,
                declaracao.tipoExplicito,
                valorFinal,
                'Constante'
            );
            this.pilhaEscoposExecucao.definirConstante(
                declaracao.simbolo.lexema,
                valorFinal,
                declaracao.tipo
            );

            return {
                tipo: declaracao.tipo,
                tipoExplicito: declaracao.tipoExplicito,
            };
        });
    }

    /**
     * Verifica o valor inicial de uma variável ou constante declarada com tipo
     * explícito: escalar (`inteiro`, `texto`, `lógico`, `caractere` etc., issue #1546),
     * classe (issue #1505) ou composto (`inteiro[]`, `dicionario<texto, inteiro>`,
     * issue #1507).
     * @param {SimboloInterface} simbolo O símbolo da variável ou constante.
     * @param {string} tipo O tipo declarado.
     * @param {boolean} tipoExplicito Se o tipo foi declarado explicitamente.
     * @param {unknown} valor O valor inicial.
     * @param {string} descricao `Variável` ou `Constante`, para a mensagem de erro.
     */
    protected verificarTipoCompostoDeclarado(
        simbolo: SimboloInterface,
        tipo: string,
        tipoExplicito: boolean,
        valor: unknown,
        descricao: 'Variável' | 'Constante'
    ): void {
        if (!tipoExplicito || tipo === 'qualquer') {
            return;
        }

        if (!ehTipoComposto(tipo)) {
            this.verificarTipoEscalarOuClasseDeclarado(simbolo, tipo, valor, descricao);
            return;
        }

        const resolver = (valorOriginal: unknown): unknown => this.resolverValor(valorOriginal);
        if (!valorCompativelComTipo(tipo, valor, resolver)) {
            // Aponta o elemento, a chave ou o valor incompatível (issue #1532).
            throw new ErroEmTempoDeExecucao(
                simbolo,
                descreverIncompatibilidadeTipoComposto(simbolo.lexema, tipo, valor, resolver) ??
                    `${descricao} '${simbolo.lexema}' é do tipo '${tipo}' e não pode receber um valor do tipo '${descreverTipoValor(valor, resolver)}'.`
            );
        }
    }

    /**
     * Verifica o valor inicial de uma variável ou constante cujo tipo anotado é
     * escalar (`inteiro`, `número`, `real`, `longo`, `lógico`, `texto`, `caractere`)
     * ou uma classe (aceitando instâncias da classe ou de suas subclasses, e `nulo`).
     */
    protected verificarTipoEscalarOuClasseDeclarado(
        simbolo: SimboloInterface,
        tipo: string,
        valor: unknown,
        descricao: 'Variável' | 'Constante'
    ): void {
        const valorResolvido = this.resolverValor(valor);
        const mensagemErro = descreverIncompatibilidadeTipoExplicito(
            simbolo.lexema,
            tipo,
            valorResolvido,
            descricao,
            (nome: string) => {
                try {
                    const elemento = this.pilhaEscoposExecucao.obterVariavelPorNome(nome);
                    return elemento?.valor instanceof DescritorTipoClasse ? elemento.valor : undefined;
                } catch (_erro: unknown) {
                    return undefined;
                }
            },
            true
        );

        if (mensagemErro !== undefined) {
            throw new ErroEmTempoDeExecucao(simbolo, mensagemErro);
        }
    }

    /**
     * Executa expressão de definição de múltiplas constantes.
     * @param declaracao A declaração `ConstMultiplo`.
     * @returns Sempre retorna nulo.
     */
    visitarDeclaracaoConstMultiplo(declaracao: ConstMultiplo): any {
        return encadear(this.avaliacaoDeclaracaoVarOuConst(declaracao), (valoresFinais: any[]) => {
            const tipoIndividual = (declaracao.tipo || '').replace('[]', '');
            for (let [indice, valor] of valoresFinais.entries()) {
                this.pilhaEscoposExecucao.definirConstante(
                    declaracao.simbolos[indice].lexema,
                    valor,
                    tipoIndividual
                );
            }

            return null;
        });
    }

    visitarExpressaoContinua(_?: Continua): ContinuarQuebra {
        return new ContinuarQuebra();
    }

    visitarExpressaoSustar(_?: any): SustarQuebra {
        return new SustarQuebra();
    }

    async visitarExpressaoRetornar(declaracao: Retorna): Promise<RetornoQuebra> {
        let valor = null;
        if (declaracao.valor != null) valor = await this.avaliar(declaracao.valor);

        return new RetornoQuebra(valor);
    }

    async visitarExpressaoFuncaoConstruto(
        funcaoConstruto: FuncaoConstruto
    ): Promise<DeleguaFuncao> {
        return new DeleguaFuncao(null, funcaoConstruto).capturarEscopo(this.pilhaEscoposExecucao);
    }

    /**
     * Em uma atribuição por índice (`v[0] = x`, `d["a"] = x`) a uma variável
     * declarada com tipo composto (`inteiro[]`, `dicionario<texto, inteiro>`),
     * verifica o tipo do elemento atribuído e, em dicionários, o da chave (issue #1507).
     * @returns {ErroEmTempoDeExecucao | undefined} O erro, se a atribuição é inválida.
     */
    protected verificarElementoAtribuidoPorIndice(
        expressao: AtribuicaoPorIndice,
        objeto: unknown,
        indice: unknown,
        valor: unknown
    ): ErroEmTempoDeExecucao | undefined {
        if (!(expressao.objeto instanceof Variavel)) {
            return undefined;
        }

        const variavelAlvo = objeto as VariavelInterface;
        if (!variavelAlvo?.tipoExplicito || !ehTipoComposto(variavelAlvo.tipo)) {
            return undefined;
        }

        const mensagemErro = verificarElementoTipoComposto(
            expressao.objeto.simbolo.lexema,
            variavelAlvo.tipo,
            this.resolverValor(indice),
            valor,
            (valorOriginal: unknown) => this.resolverValor(valorOriginal)
        );
        if (mensagemErro === undefined) {
            return undefined;
        }

        return new ErroEmTempoDeExecucao(expressao.objeto.simbolo, mensagemErro, expressao.linha);
    }

    /**
     * Avalia o objeto, o índice e o valor de uma atribuição por índice. Em
     * atribuições compostas (`d["a"][0] += 1`), o objeto e o índice são avaliados
     * uma única vez, e o valor é a operação sobre o elemento atual (issue #1501).
     * @param {AtribuicaoPorIndice} expressao A atribuição.
     * @returns O objeto, o índice e o valor.
     */
    protected async avaliarPartesAtribuicaoPorIndice(expressao: AtribuicaoPorIndice) {
        if (
            expressao.simboloOperador &&
            expressao.valor instanceof Binario &&
            expressao.valor.esquerda instanceof AcessoIndiceVariavel
        ) {
            const objeto = await this.avaliar(expressao.objeto);
            const indice = await this.avaliar(expressao.indice);
            const valor = await this.operarCompostoSobreElemento(
                expressao.valor,
                expressao.valor.esquerda,
                objeto,
                this.resolverValor(indice)
            );
            return [objeto, indice, valor];
        }

        return await Promise.all([
            this.avaliar(expressao.objeto),
            this.avaliar(expressao.indice),
            this.avaliar(expressao.valor),
        ]);
    }

    /**
     * Calcula o novo valor de um elemento em atribuição composta (`v[i] += x`):
     * lê o elemento atual pelo objeto e pelo índice já avaliados, avalia o lado
     * direito e aplica o operador (issue #1501).
     * @param {Binario} operacao A operação, cujo lado esquerdo é o elemento.
     * @param {AcessoIndiceVariavel} acesso O acesso ao elemento, para posições de erro.
     * @param {unknown} objeto O objeto, já avaliado.
     * @param {unknown} indice O índice, já resolvido.
     * @returns O novo valor do elemento, resolvido.
     */
    protected async operarCompostoSobreElemento(
        operacao: Binario,
        acesso: AcessoIndiceVariavel,
        objeto: unknown,
        indice: unknown
    ): Promise<unknown> {
        const atual = await this.lerElementoPorIndice(objeto, indice, acesso);
        const direita = await this.avaliar(operacao.direita);
        return this.resolverValor(await this.operarBinario(operacao, atual, direita));
    }

    async visitarExpressaoAtribuicaoPorIndice(expressao: AtribuicaoPorIndice): Promise<any> {
        const promises = await this.avaliarPartesAtribuicaoPorIndice(expressao);

        let objeto = promises[0];
        let indice = promises[1];
        const valor = promises[2];

        if (objeto.tipo === tipoDeDadosDelegua.TUPLA) {
            return Promise.reject(
                new ErroEmTempoDeExecucao(
                    (expressao.objeto as any).simbolo.lexema,
                    'Não é possível modificar uma tupla. As tuplas são estruturas de dados imutáveis.',
                    expressao.linha
                )
            );
        }

        const erroTipoComposto = this.verificarElementoAtribuidoPorIndice(expressao, objeto, indice, valor);
        if (erroTipoComposto !== undefined) {
            return Promise.reject(erroTipoComposto);
        }

        objeto = this.resolverValor(objeto);
        indice = this.resolverValor(indice);

        if (Array.isArray(objeto)) {
            if (indice < 0 && objeto.length !== 0) {
                while (indice < 0) {
                    indice += objeto.length;
                }
            }

            while (objeto.length < indice) {
                objeto.push(null);
            }

            objeto[indice] = valor;
        } else if (
            objeto.constructor === Object ||
            objeto instanceof ObjetoDeleguaClasse ||
            objeto instanceof DeleguaFuncao ||
            objeto instanceof DescritorTipoClasse ||
            objeto instanceof DeleguaModulo
        ) {
            objeto[indice] = valor;
        } else {
            return Promise.reject(
                new ErroEmTempoDeExecucao(
                    (expressao.objeto as any).nome,
                    'Somente listas, dicionários, classes e objetos podem ser mudados por índice.',
                    expressao.linha
                )
            );
        }

        // Atribuição por índice usada como valor devolve o valor atribuído (issue #1500).
        return this.resolverValor(valor);
    }

    async visitarExpressaoAcessoIndiceVariavel(expressao: AcessoIndiceVariavel): Promise<any> {
        const promises = await Promise.all([
            this.avaliar(expressao.entidadeChamada),
            this.avaliar(expressao.indice),
        ]);

        return this.lerElementoPorIndice(promises[0], promises[1], expressao);
    }

    /**
     * Lê o elemento de um objeto já avaliado (vetor, dicionário, tupla, texto etc.)
     * pelo índice já avaliado. Separado da visita para que atribuições compostas e
     * incrementos avaliem o alvo e o índice uma única vez (issue #1501).
     * @param {unknown} objetoAvaliado O objeto, já avaliado.
     * @param {unknown} indiceAvaliado O índice, já avaliado.
     * @param {AcessoIndiceVariavel} expressao O acesso, para posições de erro.
     * @returns O elemento.
     */
    protected async lerElementoPorIndice(
        objetoAvaliado: unknown,
        indiceAvaliado: unknown,
        expressao: AcessoIndiceVariavel
    ): Promise<unknown> {
        const objeto = this.resolverValor(objetoAvaliado);
        let valorIndice = this.resolverValor(indiceAvaliado);

        if (Array.isArray(objeto)) {
            if (!Number.isInteger(valorIndice)) {
                return Promise.reject(
                    new ErroEmTempoDeExecucao(
                        expressao.simboloFechamento,
                        'Somente inteiros podem ser usados para indexar um vetor.',
                        expressao.linha
                    )
                );
            }

            if (valorIndice < 0 && objeto.length !== 0) {
                while (valorIndice < 0) {
                    valorIndice += objeto.length;
                }
            }

            if (valorIndice >= objeto.length) {
                return Promise.reject(
                    new ErroEmTempoDeExecucao(
                        expressao.simboloFechamento,
                        'Índice do vetor fora do intervalo.',
                        expressao.linha
                    )
                );
            }

            return objeto[valorIndice];
        }

        // Qualquer tupla pode ser indexada: as de tamanho fixo (`Dupla`, `Trio` etc.,
        // criadas pela sintaxe `[(...)]` e por `paraTupla()`) e `TuplaN` (issue #1510).
        if (ehTupla(objeto)) {
            const construtos = construtosDaTupla(objeto);
            if (!Number.isInteger(valorIndice)) {
                return Promise.reject(
                    new ErroEmTempoDeExecucao(
                        expressao.simboloFechamento,
                        'Somente inteiros podem ser usados para indexar uma tupla.',
                        expressao.linha
                    )
                );
            }

            if (valorIndice < 0 && construtos.length !== 0) {
                valorIndice += construtos.length;
            }

            if (valorIndice >= construtos.length || valorIndice < 0) {
                return Promise.reject(
                    new ErroEmTempoDeExecucao(
                        expressao.simboloFechamento,
                        'Índice da tupla fora de intervalo.',
                        expressao.linha
                    )
                );
            }

            const elemento = construtos[valorIndice];
            if (elemento instanceof Literal) {
                return elemento.valor;
            }

            return elemento;
        }

        if (objeto instanceof Vetor) {
            return objeto.valores[valorIndice];
        }

        if (objeto.constructor === Object) {
            if (!Object.prototype.hasOwnProperty.call(objeto, valorIndice)) {
                return Promise.reject(
                    new ErroEmTempoDeExecucao(
                        expressao.simboloFechamento,
                        `Chave '${valorIndice}' não encontrada no dicionário.`,
                        expressao.linha
                    )
                );
            }
            if (objeto[valorIndice] === 0) return 0;
            return objeto[valorIndice];
        }

        if (
            objeto instanceof ObjetoDeleguaClasse ||
            objeto instanceof DeleguaFuncao ||
            objeto instanceof DescritorTipoClasse ||
            objeto instanceof DeleguaModulo
        ) {
            return objeto[valorIndice];
        }

        if (typeof objeto === tipoDeDadosPrimitivos.TEXTO) {
            if (!Number.isInteger(valorIndice)) {
                return Promise.reject(
                    new ErroEmTempoDeExecucao(
                        expressao.simboloFechamento,
                        'Somente inteiros podem ser usados para indexar um vetor.',
                        expressao.linha
                    )
                );
            }

            if (valorIndice < 0 && objeto.length !== 0) {
                while (valorIndice < 0) {
                    valorIndice += objeto.length;
                }
            }

            if (valorIndice >= objeto.length) {
                return Promise.reject(
                    new ErroEmTempoDeExecucao(
                        expressao.simboloFechamento,
                        'Índice fora do tamanho.',
                        expressao.linha
                    )
                );
            }

            return objeto.charAt(valorIndice);
        }

        return Promise.reject(
            new ErroEmTempoDeExecucao(
                {
                    hashArquivo: this.hashArquivoDeclaracaoAtual,
                    linha: this.linhaDeclaracaoAtual,
                } as SimboloInterface,
                'Somente listas, dicionários, classes e objetos podem ter seus valores indexados.',
                expressao.linha
            )
        );
    }

    /**
     * Método base para acesso a intervalo.
     * Por padrão lança erro, pois a maioria dos dialetos (como Delégua padrão)
     * ainda não suporta isso nativamente, apenas Pituguês.
     */
    visitarExpressaoAcessoIntervaloVariavel(expressao: AcessoIntervaloVariavel): Promise<any> {
        return Promise.reject(
            new ErroEmTempoDeExecucao(
                expressao.simboloFechamento,
                'Acesso por intervalo não implementado para este dialeto.',
                expressao.linha
            )
        );
    }

    async visitarExpressaoDefinirValor(expressao: DefinirValor): Promise<any> {
        const variavelObjeto = await this.avaliar(expressao.objeto);
        const objeto = this.resolverValor(variavelObjeto);

        if (objeto.constructor !== ObjetoDeleguaClasse && objeto.constructor !== Object) {
            return Promise.reject(
                new ErroEmTempoDeExecucao(
                    expressao.nome,
                    'Somente instâncias e dicionários podem possuir campos.',
                    expressao.linha
                )
            );
        }

        const valor = await this.avaliar(expressao.valor);
        if (objeto.constructor === ObjetoDeleguaClasse) {
            await objeto.definir(expressao.nome, valor, this);
            return valor;
        }

        if (objeto.constructor === Object) {
            objeto[expressao.nome.lexema] = valor;
        }
    }

    async visitarDeclaracaoDefinicaoFuncao(declaracao: FuncaoDeclaracao): Promise<any> {
        const funcao: any = new DeleguaFuncao(
            declaracao.simbolo.lexema,
            declaracao.funcao
        ).capturarEscopo(this.pilhaEscoposExecucao);
        funcao.documentacao = declaracao.documentacao;
        this.pilhaEscoposExecucao.definirVariavel(declaracao.simbolo.lexema, funcao);
        this.pilhaEscoposExecucao.registrarReferenciaFuncao(declaracao.id, funcao);
        return { declaracao: funcao };
    }

    /**
     * Executa uma declaração de classe.
     * Uma variável do tipo `DeleguaClasse` é adicionada à pilha de escopos de execução.
     * @param declaracao A declaração de classe.
     * @returns Sempre retorna nulo, por ser requerido pelo contrato de visita.
     */
    async visitarDeclaracaoClasse(declaracao: Classe): Promise<DescritorTipoClasse> {
        // Resolver cada superclasse listada em `herda A, B, ...`
        const superClassesResolvidas: DescritorTipoClasse[] = [];
        for (const superClasseVariavel of declaracao.superClasses) {
            const variavelSuperClasse: VariavelInterface = await this.avaliar(superClasseVariavel);
            const superClasse = variavelSuperClasse.valor;
            if (!(superClasse instanceof DescritorTipoClasse)) {
                throw new ErroEmTempoDeExecucao(
                    superClasseVariavel.nome,
                    'Superclasse precisa ser uma classe.',
                    declaracao.linha
                );
            }
            superClassesResolvidas.push(superClasse);
        }

        // Resolver cada misturável listado em `mescla X, Y, ...`
        const mesclaResolvidas: DescritorTipoClasse[] = [];
        for (const mesclaVariavel of declaracao.mesclas) {
            const variavelMisturavel: VariavelInterface = await this.avaliar(mesclaVariavel);
            const misturável = variavelMisturavel.valor;
            if (!(misturável instanceof DescritorTipoClasse)) {
                throw new ErroEmTempoDeExecucao(
                    mesclaVariavel.nome,
                    'Misturável precisa ser uma classe.',
                    declaracao.linha
                );
            }
            mesclaResolvidas.push(misturável);
        }

        // Necessário para que a declaração da classe seja acessível durante a resolução
        // dos seus próprios métodos (ex.: construtores que instanciam a própria classe).
        this.pilhaEscoposExecucao.definirVariavel(declaracao.simbolo.lexema, declaracao);

        if (superClassesResolvidas.length > 0) {
            this.pilhaEscoposExecucao.definirVariavel('super', superClassesResolvidas[0]);
        }

        const descritorTipoClasse = this.resolverMetodoDeClasse(
            declaracao,
            superClassesResolvidas,
            mesclaResolvidas
        );

        // A única exceção a isso até então é Égua Clássico, que requer declaração de propriedades.
        descritorTipoClasse.dialetoRequerDeclaracaoPropriedades = this.requerDeclaracaoPropriedades;

        this.pilhaEscoposExecucao.atribuirVariavel(declaracao.simbolo, descritorTipoClasse);
        return descritorTipoClasse;
    }

    protected resolverMetodoDeClasse(
        declaracao: Classe,
        superClassesResolvidas: DescritorTipoClasse[],
        _mesclaResolvidas: DescritorTipoClasse[]
    ): DescritorTipoClasse {
        if (declaracao.estrangeira && this.despachadorFFI) {
            const descritorFFI = this.despachadorFFI.resolverClasseEstrangeira(declaracao);
            if (descritorFFI) {
                descritorFFI.estrangeira = true;
                descritorFFI.orem = DescritorTipoClasse.computarOReM(descritorFFI);
                return descritorFFI;
            }
        }

        const metodos: { [nome: string]: DeleguaFuncao | DeleguaFuncao[] } = {};
        for (const metodoAtual of declaracao.metodos) {
            const nomeMetodo = metodoAtual.simbolo.lexema;
            const eInicializador = nomeMetodo === 'construtor';
            const funcao = new DeleguaFuncao(
                nomeMetodo,
                metodoAtual.funcao,
                undefined,
                eInicializador
            ).capturarEscopo(this.pilhaEscoposExecucao);
            funcao.documentacao = metodoAtual.documentacao;
            metodos[nomeMetodo] = funcao;
        }

        const descritorTipoClasse = new DescritorTipoClasse(
            declaracao.simbolo,
            superClassesResolvidas,
            metodos,
            declaracao.propriedades
        );

        if (
            descritorTipoClasse.superClasses.length === 0 &&
            OBJETO_BASE &&
            descritorTipoClasse !== OBJETO_BASE
        ) {
            descritorTipoClasse.superClasses = [OBJETO_BASE];
        }

        // Marcar a classe definidora em cada método, para que `super` resolva
        // a partir da classe correta em heranças de vários níveis.
        for (const funcao of Object.values(metodos)) {
            (funcao as DeleguaFuncao).classeDefinidora = descritorTipoClasse;
        }

        descritorTipoClasse.orem = DescritorTipoClasse.computarOReM(descritorTipoClasse);
        if (declaracao.estrangeira) {
            descritorTipoClasse.estrangeira = true;
        }
        return descritorTipoClasse;
    }

    /**
     * Registra uma declaração de interface no ambiente de execução.
     * Interfaces são verificadas em tempo de análise; em tempo de execução, apenas registramos
     * o nome para possíveis verificações futuras (ex: `eInstanciaDe`).
     */
    async visitarDeclaracaoInterface(_declaracao: InterfaceDeclaracao): Promise<void> {
        // Interfaces não possuem comportamento em tempo de execução.
        // São contratos verificados em tempo de análise sintática.
        return Promise.resolve();
    }

    /**
     * Procura um método de extensão nos registros de módulo e global,
     * percorrendo os tipos na ordem indicada (específico antes de base).
     */
    encontrarMetodoExtensao(
        tiposParaVerificar: string[],
        nomeMetodo: string,
        hashArquivo: number
    ): DeleguaFuncao | undefined {
        // Extensões module-scoped têm prioridade sobre as globais.
        const extensoesDoModulo = this.extensoesModulo.get(hashArquivo);
        if (extensoesDoModulo) {
            for (const tipo of tiposParaVerificar) {
                const metodo = extensoesDoModulo.get(tipo)?.get(nomeMetodo);
                if (metodo) return metodo;
            }
        }
        for (const tipo of tiposParaVerificar) {
            const metodo = this.extensoesGlobais.get(tipo)?.get(nomeMetodo);
            if (metodo) return metodo;
        }
        return undefined;
    }

    /**
     * Registra os métodos de uma declaração de extensão nos registros
     * de extensão do interpretador.
     */
    async visitarDeclaracaoExtensao(declaracao: Extensao): Promise<void> {
        const tipoNome = declaracao.simboloTipo.lexema;

        for (const metodoDeclarado of declaracao.metodos) {
            const nomeMetodo = metodoDeclarado.simbolo.lexema;
            const funcao = new DeleguaFuncao(nomeMetodo, metodoDeclarado.funcao).capturarEscopo(
                this.pilhaEscoposExecucao
            );

            if (declaracao.ehGlobal) {
                if (!this.extensoesGlobais.has(tipoNome)) {
                    this.extensoesGlobais.set(tipoNome, new Map());
                }

                const extensaoGlobal = this.extensoesGlobais.get(tipoNome);
                extensaoGlobal?.set(nomeMetodo, funcao);
            } else {
                const hash = declaracao.hashArquivo;
                if (!this.extensoesModulo.has(hash)) {
                    this.extensoesModulo.set(hash, new Map());
                }
                const mapa = this.extensoesModulo.get(hash);

                if (!mapa) {
                    throw new ErroEmTempoDeExecucao(
                        declaracao.simboloTipo,
                        'Erro interno: mapa de extensões do módulo não encontrado.',
                        declaracao.linha
                    );
                }

                if (!mapa.has(tipoNome)) {
                    mapa?.set(tipoNome, new Map());
                }
                mapa.get(tipoNome)?.set(nomeMetodo, funcao);
            }
        }
    }

    /**
     * Executa um acesso a método, normalmente de um objeto de classe.
     * @param {AcessoMetodoOuPropriedade} expressao A expressão de acesso.
     * @returns O resultado da execução.
     */
    async visitarExpressaoAcessoMetodoOuPropriedade(
        expressao: AcessoMetodoOuPropriedade
    ): Promise<any> {
        if (expressao.objeto instanceof Super) {
            const metodoSuperClasse = this.resolverMetodoSuperClasse(expressao.simbolo.lexema);
            if (metodoSuperClasse) {
                return metodoSuperClasse;
            }
        }

        let variavelObjeto: VariavelInterface = await this.avaliar(expressao.objeto);
        const nomeObjeto = this.resolverNomeObjectoAcessado(expressao.objeto);

        // Este caso acontece quando há encadeamento de métodos.
        // Por exemplo, `objeto1.metodo1().metodo2()`.
        // Como `RetornoQuebra` também possui `valor`, precisamos extrair o
        // valor dele primeiro.
        if (variavelObjeto.constructor === RetornoQuebra) {
            variavelObjeto = (variavelObjeto as RetornoQuebra).valor;
        }

        const objeto = this.resolverValor(variavelObjeto);

        // Outro caso que `instanceof` simplesmente não funciona para casos em Liquido,
        // então testamos também o nome do construtor.
        if (
            objeto instanceof ObjetoDeleguaClasse ||
            objeto.constructor === ObjetoDeleguaClasse
        ) {
            const valor = await objeto.obter(expressao.simbolo, this);
            if (valor === 0) return 0;
            return valor || null;
        }

        // Objeto simples do JavaScript, ou dicionário de Delégua.
        if (objeto.constructor === Object) {
            if (expressao.simbolo.lexema in primitivasDicionario) {
                const metodoDePrimitivaDicionario: Function =
                    primitivasDicionario[expressao.simbolo.lexema].implementacao;
                return new MetodoPrimitiva(
                    nomeObjeto,
                    objeto,
                    metodoDePrimitivaDicionario,
                    expressao.simbolo.lexema,
                    'dicionário'
                );
            }

            return objeto[expressao.simbolo.lexema];
        }

        // Casos em que o objeto possui algum outro tipo que não o de objeto simples.
        // Normalmente executam quando uma biblioteca é importada, e estamos tentando
        // obter alguma propriedade ou método desse objeto.

        // Caso 1: Função tradicional do JavaScript.
        if (typeof objeto[expressao.simbolo.lexema] === tipoDeDadosPrimitivos.FUNCAO) {
            return objeto[expressao.simbolo.lexema];
        }

        // Caso 2: Objeto tradicional do JavaScript.
        if (typeof objeto[expressao.simbolo.lexema] === tipoDeDadosPrimitivos.OBJETO) {
            return objeto[expressao.simbolo.lexema];
        }

        let tipoObjeto = variavelObjeto.tipo;
        if (tipoObjeto === null || tipoObjeto === undefined) {
            tipoObjeto = inferirTipoVariavel(variavelObjeto as any);
        }

        // Trata qualquer tipo terminado em '[]' como vetor
        if (tipoObjeto && tipoObjeto.endsWith('[]')) {
            if (expressao.simbolo.lexema in primitivasVetor) {
                const metodo = primitivasVetor[expressao.simbolo.lexema].implementacao as (...args: any[]) => any;

                return new MetodoPrimitiva(
                    nomeObjeto,
                    objeto,
                    metodo,
                    expressao.simbolo.lexema,
                    tipoObjeto
                );
            }
        }

        // Caso 3: Vetor simples do JavaScript.
        if (Array.isArray(objeto)) {
            if (expressao.simbolo.lexema in primitivasVetor) {
                const metodoDePrimitivaVetor: Function =
                    primitivasVetor[expressao.simbolo.lexema].implementacao;
                // Limitação conhecida: quando o vetor pertence a um objeto pai (ex.: um dicionário),
                // as bibliotecas padrão registram a mutação pelo nome do vetor na pilha de escopos,
                // o que não funciona corretamente nesse caso. Requer refatoração futura.
                return new MetodoPrimitiva(
                    nomeObjeto,
                    objeto,
                    metodoDePrimitivaVetor,
                    expressao.simbolo.lexema,
                    tipoObjeto
                );
            }
        }

        // A partir daqui, presume-se que o objeto é uma das estruturas
        // de Delégua.
        if (objeto instanceof DeleguaModulo) {
            const nomeComponente = expressao.simbolo.lexema;
            return nomeComponente in objeto.componentes ? objeto.componentes[nomeComponente] : null;
        }

        return Promise.reject(
            new ErroEmTempoDeExecucao(
                expressao.simbolo,
                `Método ou propriedade para objeto não encontrado: ${expressao.simbolo.lexema}.`,
                expressao.linha
            )
        );
    }

    visitarExpressaoIsto(expressao: Isto): any {
        return this.procurarVariavel(expressao.simboloChave);
    }

    async visitarExpressaoDicionario(expressao: Dicionario): Promise<any> {
        const dicionario: { [chave: string]: any } = {};
        for (let i = 0; i < expressao.chaves.length; i++) {
            if (expressao.esSpread && expressao.esSpread[i]) {
                const dicionarioParaDesempacotar = this.resolverValor(
                    await this.avaliar(expressao.valores[i])
                );

                // Validação: verificar se é realmente um dicionário
                if (
                    typeof dicionarioParaDesempacotar !== 'object' ||
                    dicionarioParaDesempacotar === null ||
                    Array.isArray(dicionarioParaDesempacotar)
                ) {
                    throw new ErroEmTempoDeExecucao(
                        { linha: expressao.linha, lexema: '**' } as any,
                        `Operador '**' só pode ser usado com dicionários. Tipo encontrado: ${
                            dicionarioParaDesempacotar === null
                                ? 'nulo'
                                : Array.isArray(dicionarioParaDesempacotar)
                                  ? 'vetor'
                                  : typeof dicionarioParaDesempacotar
                        }`,
                        expressao.linha
                    );
                }

                // Desempacotar: copiar todas as propriedades
                Object.assign(dicionario, dicionarioParaDesempacotar);
            } else {
                const promises = await Promise.all([
                    this.avaliar(expressao.chaves[i]),
                    this.avaliar(expressao.valores[i]),
                ]);

                if (typeof promises[0] === 'boolean') {
                    const chaveLogico: string = promises[0] === true ? 'verdadeiro' : 'falso';
                    dicionario[chaveLogico] = this.resolverValor(promises[1]);
                    continue;
                }

                dicionario[promises[0].toString()] = this.resolverValor(promises[1]);
            }
        }

        return dicionario;
    }

    async visitarExpressaoVetor(expressao: Vetor): Promise<any> {
        const valores = [];
        for (let i = 0; i < expressao.elementos.length; i++) {
            valores.push(this.resolverValor(await this.avaliar(expressao.elementos[i])));
        }

        return valores;
    }

    /**
     * Resolve `super.metodo` procurando o método nas superclasses da classe
     * que está executando o método atual (ou, na falta dela, da classe da instância),
     * e vincula o método encontrado à instância atual.
     * @param nomeMetodo O nome do método.
     * @returns O método vinculado, ou `null` se não encontrado.
     */
    protected resolverMetodoSuperClasse(nomeMetodo: string): any {
        const instancia = this.pilhaEscoposExecucao.obterVariavelPorNome('isto')
            .valor as ObjetoDeleguaClasse;
        let classePartida: DescritorTipoClasse = instancia.classe;
        try {
            classePartida = this.pilhaEscoposExecucao.obterVariavelPorNome('classeExecutora').valor;
        } catch (_erro: any) {
            // Sem classe executora registrada, usa a classe da instância.
        }

        for (const superClasse of classePartida.superClasses || []) {
            const metodo = superClasse.encontrarMetodo(nomeMetodo);
            if (metodo) {
                return metodo.funcaoPorMetodoDeClasse(instancia);
            }
        }

        return null;
    }

    visitarExpressaoSuper(expressao: Super): any {
        const objeto: VariavelInterface = this.pilhaEscoposExecucao.obterVariavelPorNome('isto');
        return objeto.valor;
    }

    /**
     * Executa expressão de definição de variável.
     * @param declaracao A declaração Var
     * @returns Um descritor de informações importantes para o retorno externo.
     */
    visitarDeclaracaoVar(declaracao: Var): any {
        return encadear(this.avaliacaoDeclaracaoVarOuConst(declaracao), (valorFinal: any) => {
            let tipoResolvido = declaracao.tipo;
            if (tipoResolvido.startsWith('função<') && tipoResolvido.endsWith('>')) {
                tipoResolvido = tipoResolvido.slice('função<'.length, -1);
            }

            this.verificarTipoCompostoDeclarado(
                declaracao.simbolo,
                declaracao.tipo,
                declaracao.tipoExplicito,
                valorFinal,
                'Variável'
            );

            if (!declaracao.tipoExplicito && tipoResolvido === tipoDeDadosDelegua.QUALQUER && valorFinal instanceof Array) {
                tipoResolvido = inferirTipoVariavel(valorFinal) as string;
            }

            this.pilhaEscoposExecucao.definirVariavel(
                declaracao.simbolo.lexema,
                valorFinal,
                tipoResolvido,
                declaracao.tipoExplicito && declaracao.tipoOriginal !== 'qualquer'
            );

            return null;
        });
    }

    /**
     * Executa expressão de definição de múltiplas variáveis.
     * @param declaracao A declaração `VarMultiplo`.
     * @returns Sempre retorna nulo.
     */
    visitarDeclaracaoVarMultiplo(declaracao: VarMultiplo): any {
        return encadear(this.avaliacaoDeclaracaoVarOuConst(declaracao), (valoresFinais: any[]) => {
            const tipoIndividual = (declaracao.tipo || '').replace('[]', '');
            for (let [indice, valor] of valoresFinais.entries()) {
                this.pilhaEscoposExecucao.definirVariavel(
                    declaracao.simbolos[indice].lexema,
                    valor,
                    tipoIndividual
                );
            }

            return null;
        });
    }

    /**
     * Formata uma string usando o operador % (similar ao Python).
     * @param formato A string de formato com especificadores (ex: "Olá %s").
     * @param valores Os valores para substituir (pode ser um único valor ou uma tupla/vetor).
     * @param operador O símbolo do operador para mensagens de erro.
     * @returns A string formatada.
     */
    private formatarStringComOperadorPorcentagem(
        formato: string,
        valores: any,
        operador: any
    ): string {
        let valoresArray: any[];

        // Verificar se é uma TuplaN (verifica instanceof OU propriedade elementos/tipo para maior compatibilidade)
        if (
            valores instanceof TuplaN ||
            (valores &&
                valores.tipo === 'tupla' &&
                valores.elementos &&
                Array.isArray(valores.elementos))
        ) {
            valoresArray = valores.elementos.map((elem: any) => {
                if (
                    elem instanceof Literal ||
                    (elem && typeof elem === 'object' && elem.hasOwnProperty('valor'))
                ) {
                    return this.resolverValor(elem.valor);
                }
                return this.resolverValor(elem);
            });
        } else if (Array.isArray(valores)) {
            valoresArray = valores.map((v) => this.resolverValor(v));
        } else {
            const valorResolvido = this.resolverValor(valores);

            if (Array.isArray(valorResolvido)) {
                valoresArray = valorResolvido.map((v) => this.resolverValor(v));
            } else {
                valoresArray = [valorResolvido];
            }
        }

        let indiceValor = 0;
        let resultado = '';
        let i = 0;

        while (i < formato.length) {
            if (formato[i] === '%') {
                if (i + 1 >= formato.length) {
                    throw new ErroEmTempoDeExecucao(
                        operador,
                        'Formato inválido: % no final da string',
                        operador.linha
                    );
                }

                const proximoChar = formato[i + 1];

                // %% -> % literal
                if (proximoChar === '%') {
                    resultado += '%';
                    i += 2;
                    continue;
                }

                // Verificar se ainda temos valores para substituir
                if (indiceValor >= valoresArray.length) {
                    throw new ErroEmTempoDeExecucao(
                        operador,
                        'Argumentos insuficientes para a string de formatação',
                        operador.linha
                    );
                }

                const valor = valoresArray[indiceValor];
                indiceValor++;

                // Processar especificadores de formato
                if (proximoChar === 's') {
                    // %s - string
                    resultado += this.paraTexto(valor);
                    i += 2;
                } else if (proximoChar === 'd') {
                    // %d - inteiro
                    const valorNumerico = Number(valor);
                    if (isNaN(valorNumerico)) {
                        throw new ErroEmTempoDeExecucao(
                            operador,
                            `Esperado número para %d, mas recebeu ${typeof valor}`,
                            operador.linha
                        );
                    }
                    resultado += Math.floor(valorNumerico).toString();
                    i += 2;
                } else if (proximoChar === 'f') {
                    // %f - flutuante
                    const valorNumerico = Number(valor);
                    if (isNaN(valorNumerico)) {
                        throw new ErroEmTempoDeExecucao(
                            operador,
                            `Esperado número para %f, mas recebeu ${typeof valor}`,
                            operador.linha
                        );
                    }
                    resultado += valorNumerico.toString();
                    i += 2;
                } else if (proximoChar === '.') {
                    // %.nf - flutuante com n casas decimais
                    let j = i + 2;
                    let casasDecimais = '';
                    while (j < formato.length && formato[j] >= '0' && formato[j] <= '9') {
                        casasDecimais += formato[j];
                        j++;
                    }

                    if (j >= formato.length || formato[j] !== 'f') {
                        throw new ErroEmTempoDeExecucao(
                            operador,
                            'Formato inválido: esperado %.nf (ex: %.2f)',
                            operador.linha
                        );
                    }

                    const precisao = parseInt(casasDecimais, 10);
                    const valorNumerico = Number(valor);
                    if (isNaN(valorNumerico)) {
                        throw new ErroEmTempoDeExecucao(
                            operador,
                            `Esperado número para %.${precisao}f, mas recebeu ${typeof valor}`,
                            operador.linha
                        );
                    }
                    resultado += valorNumerico.toFixed(precisao);
                    i = j + 1;
                } else if (proximoChar === 'x') {
                    // %x - hexadecimal (caixa baixa)
                    const valorNumerico = Number(valor);
                    if (isNaN(valorNumerico)) {
                        throw new ErroEmTempoDeExecucao(
                            operador,
                            `Esperado número para %x, mas recebeu ${typeof valor}`,
                            operador.linha
                        );
                    }
                    resultado += Math.floor(valorNumerico).toString(16);
                    i += 2;
                } else if (proximoChar === 'X') {
                    // %X - hexadecimal (caixa alta)
                    const valorNumerico = Number(valor);
                    if (isNaN(valorNumerico)) {
                        throw new ErroEmTempoDeExecucao(
                            operador,
                            `Esperado número para %X, mas recebeu ${typeof valor}`,
                            operador.linha
                        );
                    }
                    resultado += Math.floor(valorNumerico).toString(16).toUpperCase();
                    i += 2;
                } else if (proximoChar === 'o') {
                    // %o - octal
                    const valorNumerico = Number(valor);
                    if (isNaN(valorNumerico)) {
                        throw new ErroEmTempoDeExecucao(
                            operador,
                            `Esperado número para %o, mas recebeu ${typeof valor}`,
                            operador.linha
                        );
                    }
                    resultado += Math.floor(valorNumerico).toString(8);
                    i += 2;
                } else {
                    throw new ErroEmTempoDeExecucao(
                        operador,
                        `Especificador de formato desconhecido: %${proximoChar}`,
                        operador.linha
                    );
                }
            } else {
                resultado += formato[i];
                i++;
            }
        }

        // Verificar se há valores não utilizados
        if (indiceValor < valoresArray.length) {
            throw new ErroEmTempoDeExecucao(
                operador,
                'Nem todos os argumentos foram convertidos durante a formatação da string.',
                operador.linha
            );
        }

        return resultado;
    }

    paraTexto(objeto: any): string {
        if (objeto === null || objeto === undefined) return tipoDeDadosDelegua.NULO;
        if (typeof objeto === tipoDeDadosPrimitivos.BOOLEANO) {
            return objeto ? 'verdadeiro' : 'falso';
        }

        if (objeto.valor instanceof ObjetoPadrao) return objeto.valor.paraTexto();
        if (objeto instanceof Literal) return this.paraTexto(objeto.valor);
        if (
            objeto instanceof ObjetoDeleguaClasse ||
            objeto instanceof DeleguaFuncao ||
            objeto instanceof DescritorTipoClasse ||
            objeto instanceof FuncaoPadrao
        )
            return objeto.paraTexto();

        if (objeto instanceof RetornoQuebra) {
            if (typeof objeto.valor === 'boolean') return objeto.valor ? 'verdadeiro' : 'falso';
        }

        if (objeto instanceof Date) {
            const formato = Intl.DateTimeFormat('pt', {
                dateStyle: 'full',
                timeStyle: 'full',
            });
            return formato.format(objeto);
        }

        if (Array.isArray(objeto)) {
            let retornoVetor: string = '[';
            for (let elemento of objeto) {
                if (Array.isArray(elemento)) {
                    retornoVetor += `${this.paraTexto(elemento)}, `;
                    continue;
                }
                if (typeof elemento === 'object') {
                    retornoVetor +=
                        elemento === null
                            ? 'null, '
                            : `${this.paraTextoDicionario(elemento)}, `;
                    continue;
                }
                retornoVetor +=
                    typeof elemento === 'string'
                        ? `'${elemento}', `
                        : `${this.paraTexto(elemento)}, `;
            }

            if (retornoVetor.length > 1) {
                retornoVetor = retornoVetor.slice(0, -2);
            }
            retornoVetor += ']';

            return retornoVetor;
        }

        switch (objeto.constructor) {
            case Object:
                if ('tipo' in objeto) {
                    switch (objeto.tipo) {
                        case 'dicionário':
                            const valorResolvido = this.resolverValorRecursivo(objeto.valor);
                            return this.paraTextoDicionario(valorResolvido);
                        default:
                            return objeto.valor;
                    }
                }
        }

        if (typeof objeto === tipoDeDadosPrimitivos.OBJETO) {
            return this.paraTextoDicionario(objeto);
        }

        return objeto.toString();
    }

    protected paraTextoDicionario(
        objeto: Record<string, unknown>,
        visitados: Set<unknown> = new Set()
    ): string {
        if (visitados.has(objeto)) {
            return '{...}';
        }
        visitados.add(objeto);

        const entradas: string[] = [];
        for (const propriedade in objeto) {
            let valor: unknown = objeto[propriedade];
            if (valor === undefined) {
                continue;
            }
            if (typeof valor === tipoDeDadosPrimitivos.BOOLEANO) {
                valor = valor ? 'verdadeiro' : 'falso';
            }
            entradas.push(
                `${JSON.stringify(propriedade)}: ${this.paraTextoValorDicionario(valor, visitados)}`
            );
        }

        visitados.delete(objeto);
        return `{${entradas.join(', ')}}`;
    }

    protected paraTextoValorDicionario(valor: unknown, visitados: Set<unknown>): string {
        if (valor === null) {
            return 'null';
        }
        if (Array.isArray(valor)) {
            return this.paraTexto(valor);
        }
        if (typeof valor === 'object') {
            if (typeof (valor as { toJSON?: unknown }).toJSON === 'function') {
                return JSON.stringify(valor);
            }
            return this.paraTextoDicionario(valor as Record<string, unknown>, visitados);
        }
        return JSON.stringify(valor);
    }

    /**
     * Efetivamente executa uma declaração.
     * @param declaracao A declaração a ser executada.
     * @returns O resultado parcial da execução, normalmente usado por
     *          ferramentas externas.
     */
    executar(declaracao: Declaracao): any {
        return encadear(declaracao.aceitar(this), (resultado: any) => {
            // Alguns casos não possuem retorno, como declarações `se`, `enquanto`, etc.,
            // que não satisfazem suas respectivas condições.
            if (resultado === null || resultado === undefined) {
                return null;
            }

            // Se o retorno já possui um `valorRetornado`, apenas retorna o resultado.
            if (resultado.hasOwnProperty('valorRetornado')) {
                return resultado;
            }

            let tipoResultado = resultado.tipo;
            switch (resultado.constructor) {
                case DescritorTipoClasse:
                    tipoResultado = resultado.simboloOriginal.lexema;
                    break;
                default:
                    if (!tipoResultado) {
                        tipoResultado = inferirTipoVariavel(resultado);
                    }
                    break;
            }

            return {
                hashArquivo: declaracao.hashArquivo,
                linha: declaracao.linha,
                valorRetornado: resultado,
                tipo: tipoResultado,
            } as ResultadoParcialInterpretadorInterface;
        });
    }

    /**
     * Executa o último escopo empilhado no topo na pilha de escopos do interpretador.
     * Esse método pega exceções, mas apenas as devolve.
     *
     * O tratamento das exceções é feito de acordo com o bloco chamador.
     * Por exemplo, em `tente ... pegue ... finalmente`, a exceção é capturada e tratada.
     * Em outros blocos, pode ser desejável ter o erro em tela.
     * @param manterAmbiente Se verdadeiro, ambiente do topo da pilha de escopo é copiado para o ambiente imediatamente abaixo.
     * @returns O resultado da execução do escopo, se houver.
     */
    executarUltimoEscopo(manterAmbiente = false): any {
        const ultimoEscopo = this.pilhaEscoposExecucao.topoDaPilha();
        // O escopo de nível superior fica logo acima do escopo global.
        const ehEscopoRaiz = this.pilhaEscoposExecucao.elementos() <= 2;
        let retornoExecucao: any;

        // Substitui o `finally` original: precisa rodar em toda saída (sucesso, erro síncrono
        // ou rejeição assíncrona), então é chamado explicitamente em cada um desses três casos
        // abaixo, nunca implicitamente — não há `finally` de verdade quando não se usa `await`.
        const finalizar = (): void => {
            this.pilhaEscoposExecucao.removerUltimo();
            const escopoAnterior = this.pilhaEscoposExecucao.topoDaPilha();

            if (manterAmbiente || (retornoExecucao && retornoExecucao.preservarEscopo === true)) {
                escopoAnterior.espacoMemoria.valores = Object.assign(
                    escopoAnterior.espacoMemoria.valores,
                    ultimoEscopo.espacoMemoria.valores
                );
            }
        };

        const tratarErro = (erro: any): any => {
            try {
                const declaracaoAtual = ultimoEscopo.declaracoes[ultimoEscopo.declaracaoAtual];
                this.registrarErro(erro, declaracaoAtual?.linha, declaracaoAtual?.hashArquivo, ehEscopoRaiz);
                // Apenas o escopo raiz encerra a execução com o erro registrado.
                // Escopos internos (blocos, laços, corpos de funções) propagam o erro,
                // para que a execução não continue após a falha.
                if (ehEscopoRaiz && !this.emDeclaracaoTente) {
                    return undefined;
                }
                return Promise.reject(erro);
            } finally {
                finalizar();
            }
        };

        const proximaDeclaracao = (): any => {
            if (
                (retornoExecucao && retornoExecucao.valorRetornado instanceof Quebra) ||
                ultimoEscopo.declaracaoAtual >= ultimoEscopo.declaracoes.length
            ) {
                finalizar();
                return retornoExecucao;
            }

            const declaracaoAtual = ultimoEscopo.declaracoes[ultimoEscopo.declaracaoAtual];
            this.linhaDeclaracaoAtual = declaracaoAtual.linha;
            this.hashArquivoDeclaracaoAtual = declaracaoAtual.hashArquivo;

            return encadear(this.executar(declaracaoAtual), (resultado: any) => {
                retornoExecucao = resultado;
                ultimoEscopo.declaracaoAtual++;
                return proximaDeclaracao();
            });
        };

        try {
            const resultadoOuPromise = proximaDeclaracao();
            // Um throw síncrono em qualquer passo da recursão é pego pelo catch abaixo; um
            // erro que só aparece depois de a cadeia já ter virado uma Promise (algum passo
            // realmente assíncrono no meio) vira uma rejeição, pega aqui.
            return resultadoOuPromise instanceof Promise
                ? resultadoOuPromise.catch(tratarErro)
                : resultadoOuPromise;
        } catch (erro: any) {
            return tratarErro(erro);
        }
    }

    /**
     * Interpretação sem depurador, com medição de performance.
     * Método que efetivamente inicia o processo de interpretação.
     * @param declaracoes Um vetor de declarações gerado pelo Avaliador Sintático.
     * @param manterAmbiente Se ambiente de execução (variáveis, classes, etc.) deve ser mantido. Normalmente usado
     *                       pelo modo REPL (LAIR).
     * @returns Um objeto com o resultado da interpretação.
     */
    async executarChamavel(chamavel: Chamavel, argumentos: any[]): Promise<any> {
        if (chamavel instanceof FuncaoPadrao) {
            return chamavel.chamar(this, argumentos, null);
        }

        const argumentosFormatados: ArgumentoInterface[] = argumentos.map((valor) => ({
            nome: null,
            valor,
        }));
        return chamavel.chamar(this, argumentosFormatados, null);
    }

    async interpretar(
        declaracoes: Declaracao[],
        manterAmbiente = false
    ): Promise<RetornoInterpretadorInterface> {
        this.erros = [];
        this.errosRegistrados = new WeakSet<object>();
        this.emDeclaracaoTente = false;
        this.linhaDeclaracaoAtual = -1;
        this.hashArquivoDeclaracaoAtual = -1;

        // Classes podem ser declaradas antes das classes das quais herdam (issue #1512).
        declaracoes = reordenarClassesPorHeranca(declaracoes);

        const escopoExecucao: EscopoExecucaoInterface = {
            declaracoes: declaracoes,
            declaracaoAtual: 0,
            espacoMemoria: new EspacoMemoria(),
            finalizado: false,
            tipo: 'outro',
            emLacoRepeticao: false,
        };
        this.pilhaEscoposExecucao.empilhar(escopoExecucao);

        const inicioInterpretacao: [number, number] = hrtime();
        try {
            const retornoOuErro = await this.executarUltimoEscopo(manterAmbiente);

            if (retornoOuErro !== undefined) {
                this.resultadoInterpretador.push(retornoOuErro);
            }
        } catch (erro: any) {
            throw new Error(
                `Não deveria estar caindo aqui. Há erros no interpretador que não estão tratados corretamente. Erro atual: ${JSON.stringify(erro)}.`
            );
        } finally {
            if (this.performance) {
                const deltaInterpretacao: [number, number] = hrtime(inicioInterpretacao);
                console.log(
                    `[Interpretador] Tempo para interpretaçao: ${deltaInterpretacao[0] * 1e9 + deltaInterpretacao[1]}ns`
                );
            }

            if (!manterAmbiente) {
                this.despachadorFFI?.descarregarTudo();
            }

            const retorno = {
                erros: this.erros,
                resultado: this.resultadoInterpretador,
            } as RetornoInterpretadorInterface;

            this.resultadoInterpretador = [];
            return retorno;
        }
    }
}
