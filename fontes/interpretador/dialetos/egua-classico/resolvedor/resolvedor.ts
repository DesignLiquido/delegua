import {
    AcessoIntervaloVariavel,
    AcessoMetodoOuPropriedade,
    AcessoPropriedade,
    ArgumentoReferenciaFuncao,
    Atribuir,
    ComentarioComoConstruto,
    ExpressaoRegular,
    FimPara,
    FormatacaoEscrita,
    Leia,
    ReferenciaFuncao,
    Separador,
    Super,
    TipoDe,
    Tupla,
    TuplaN,
    Variavel,
    AtribuicaoMultipla,
} from '../../../../construtos';
import {
    Bloco,
    CabecalhoPrograma,
    Comentario,
    Const,
    ConstMultiplo,
    Declaracao,
    EscrevaMesmaLinha,
    Expressao,
    ParaCada,
    Se,
    TendoComo,
    TextoDocumentacao,
    Var,
    VarMultiplo,
} from '../../../../declaracoes';
import { InicioAlgoritmo } from '../../../../declaracoes/inicio-algoritmo';
import { ConstrutoInterface } from '../../../../interfaces/construtos/construto-interface';
import { EspacoMemoria } from '../../../espaco-memoria';
import { InterpretadorInterface, SimboloInterface } from '../../../../interfaces';
import { PilhaEscoposExecucaoInterface } from '../../../../interfaces/pilha-escopos-execucao-interface';
import { ResolvedorInterface } from '../../../../interfaces/resolvedor-interface';
import { RetornoInterpretadorInterface } from '../../../../interfaces/retornos';
import { ErroResolvedor } from './erro-resolvedor';
import { PilhaEscopos } from './pilha-escopos';
import { RetornoResolvedor } from '../../../../interfaces/egua-classico/retorno-resolvedor-interface';

const TipoFuncao = {
    NENHUM: 'NENHUM',
    FUNÇÃO: 'FUNÇÃO',
    CONSTRUTOR: 'CONSTRUTOR',
    METODO: 'METODO',
};

const TipoClasse = {
    NENHUM: 'NENHUM',
    CLASSE: 'CLASSE',
    SUBCLASSE: 'SUBCLASSE',
};

const TipoLoop = {
    NENHUM: 'NENHUM',
    ENQUANTO: 'ENQUANTO',
    ESCOLHA: 'ESCOLHA',
    PARA: 'PARA',
    FAZER: 'FAZER',
};

/**
 * O Resolvedor (Resolver) é responsável por catalogar todos os identificadores complexos, como por exemplo: funções, classes, variáveis,
 * e delimitar os escopos onde esses identificadores existem.
 *
 * Exemplo: uma classe A declara dois métodos chamados M e N. Todas as variáveis declaradas dentro de M não podem ser vistas por N, e vice-versa.
 * No entanto, todas as variáveis declaradas dentro da classe A podem ser vistas tanto por M quanto por N.
 *
 * Não faz sentido ser implementado nos outros interpretadores pelos outros optarem por uma pilha de execução que
 * espera importar qualquer coisa a qualquer momento.
 */
export class ResolvedorEguaClassico implements ResolvedorInterface, InterpretadorInterface {
    erros: ErroResolvedor[];
    escopos: PilhaEscopos;
    locais: Map<ConstrutoInterface, number>;
    funcaoAtual: any;
    classeAtual: any;
    cicloAtual: any;
    interfaceEntradaSaida: any = null;
    hashArquivoDeclaracaoAtual: number;
    linhaDeclaracaoAtual: number;
    classeAtualEmExecucao: any = null;

    diretorioBase: any;
    funcaoDeRetorno: Function;
    pilhaEscoposExecucao: PilhaEscoposExecucaoInterface;

    constructor() {
        this.erros = [];
        this.escopos = new PilhaEscopos();
        this.locais = new Map();

        this.funcaoAtual = TipoFuncao.NENHUM;
        this.classeAtual = TipoClasse.NENHUM;
        this.cicloAtual = TipoClasse.NENHUM;
    }

    visitarExpressaoTuplaN(expressao: TuplaN): Promise<any> | void {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    visitarExpressaoAcessoIntervaloVariavel(
        expressao: AcessoIntervaloVariavel
    ): Promise<any> | void {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    visitarDeclaracaoTextoDocumentacao(declaracao: TextoDocumentacao): Promise<any> | void {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    resolverValor(objeto: any) {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    visitarExpressaoSeparador(expressao: Separador): Promise<any> | void {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    visitarExpressaoComentario(expressao: ComentarioComoConstruto): Promise<any> | void {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    visitarExpressaoDeleguaFuncao(declaracao: any) {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    visitarExpressaoArgumentoReferenciaFuncao(
        expressao: ArgumentoReferenciaFuncao
    ): Promise<any> | void {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    visitarExpressaoReferenciaFuncao(expressao: ReferenciaFuncao): Promise<any> | void {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    visitarExpressaoAcessoPropriedade(expressao: AcessoPropriedade): Promise<any> | void {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    visitarExpressaoAcessoMetodo(expressao: any) {
        throw new Error('Método não implementado.');
    }

    visitarDeclaracaoComentario(declaracao: Comentario): Promise<any> {
        return Promise.resolve();
    }

    /* istanbul ignore next */
    visitarDeclaracaoTendoComo(declaracao: TendoComo): Promise<any> {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    visitarDeclaracaoInicioAlgoritmo(declaracao: InicioAlgoritmo): Promise<any> {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    visitarDeclaracaoCabecalhoPrograma(declaracao: CabecalhoPrograma): Promise<any> {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    visitarExpressaoTupla(expressao: Tupla): Promise<any> {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    visitarExpressaoAcessoElementoMatriz(expressao: any): never {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    visitarExpressaoAtribuicaoMultipla(_expressao: AtribuicaoMultipla): Promise<never> {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    visitarExpressaoAtribuicaoPorIndicesMatriz(expressao: any): Promise<any> {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    visitarExpressaoExpressaoRegular(expressao: ExpressaoRegular): Promise<any> {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    visitarExpressaoTipoDe(expressao: TipoDe): Promise<any> {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    visitarExpressaoFalhar(expressao: any): Promise<any> {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    visitarDeclaracaoParaCada(declaracao: ParaCada): Promise<any> {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    visitarDeclaracaoConst(declaracao: Const): Promise<any> {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    visitarDeclaracaoConstMultiplo(declaracao: ConstMultiplo): Promise<any> {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    visitarExpressaoFimPara(declaracao: FimPara): never {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    visitarExpressaoFormatacaoEscrita(declaracao: FormatacaoEscrita): never {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    visitarDeclaracaoEscrevaMesmaLinha(declaracao: EscrevaMesmaLinha): never {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    avaliar(expressao: any) {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    eVerdadeiro(objeto: any): boolean {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    verificarOperandoNumero(operador: SimboloInterface, operando: any): void {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    eIgual(esquerda: any, direita: any): boolean {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    verificarOperandosNumeros(operador: SimboloInterface, direita: any, esquerda: any): void {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    procurarVariavel(nome: SimboloInterface, expressao: any) {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    visitarExpressaoLeia(expressao: Leia): Promise<any> {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    executarBloco(declaracoes: Declaracao[], ambiente?: EspacoMemoria): Promise<any> {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    paraTexto(objeto: any) {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    executar(declaracao: Declaracao, mostrarResultado: boolean) {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    interpretar(
        declaracoes: Declaracao[],
        manterAmbiente?: boolean
    ): Promise<RetornoInterpretadorInterface> {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    finalizacao(): void {
        throw new Error('Método não implementado.');
    }

    definir(simbolo: SimboloInterface): void {
        if (this.escopos.eVazio()) return;
        this.escopos.topoDaPilha()[simbolo.lexema] = true;
    }

    declarar(simbolo: SimboloInterface): void {
        if (this.escopos.eVazio()) return;
        const escopo = this.escopos.topoDaPilha();
        if (escopo.hasOwnProperty(simbolo.lexema)) {
            const erro = new ErroResolvedor(
                simbolo,
                'Variável com esse nome já declarada neste escopo.'
            );
            this.erros.push(erro);
        }

        escopo[simbolo.lexema] = false;
    }

    inicioDoEscopo(): void {
        this.escopos.empilhar({});
    }

    finalDoEscopo(): void {
        this.escopos.removerUltimo();
    }

    resolverLocal(expressao: ConstrutoInterface, simbolo: SimboloInterface): void {
        for (let i = this.escopos.pilha.length - 1; i >= 0; i--) {
            if (this.escopos.pilha[i].hasOwnProperty(simbolo.lexema)) {
                this.locais.set(expressao, this.escopos.pilha.length - 1 - i);
            }
        }
    }

    visitarExpressaoBloco(declaracao: Bloco): any {
        this.inicioDoEscopo();
        this.resolver(declaracao.declaracoes);
        this.finalDoEscopo();
        return null;
    }

    visitarExpressaoDeVariavel(expressao: Variavel): any {
        if (
            !this.escopos.eVazio() &&
            this.escopos.topoDaPilha()[expressao.simbolo.lexema] === false
        ) {
            const erro = new ErroResolvedor(
                expressao.simbolo,
                'Não é possível ler a variável local em seu próprio inicializador.'
            );
            this.erros.push(erro);
            throw erro;
        }
        this.resolverLocal(expressao, expressao.simbolo);
        return null;
    }

    visitarDeclaracaoVar(declaracao: Var): any {
        this.declarar(declaracao.simbolo);
        if (declaracao.inicializador !== null) {
            this.resolver(declaracao.inicializador);
        }
        this.definir(declaracao.simbolo);
        return null;
    }

    /* istanbul ignore next */
    visitarDeclaracaoVarMultiplo(declaracao: VarMultiplo): any {
        throw new Error('Método não implementado.');
    }

    visitarExpressaoDeAtribuicao(expressao: Atribuir): any {
        this.resolver(expressao.valor);
        const alvoVariavel = expressao.alvo as Variavel;
        this.resolverLocal(expressao, alvoVariavel.simbolo);
        return null;
    }

    resolverFuncao(funcao: any, funcType: any): void {
        const enclosingFunc = this.funcaoAtual;
        this.funcaoAtual = funcType;

        this.inicioDoEscopo();
        const parametros = funcao.parametros;

        if (parametros && parametros.length > 0) {
            for (let i = 0; i < parametros.length; i++) {
                this.declarar(parametros[i]['nome']);
                this.definir(parametros[i]['nome']);
            }
        }

        this.resolver(funcao.corpo);
        this.finalDoEscopo();

        this.funcaoAtual = enclosingFunc;
    }

    visitarDeclaracaoDefinicaoFuncao(declaracao: any): Promise<any> {
        this.declarar(declaracao.simbolo);
        this.definir(declaracao.simbolo);

        this.resolverFuncao(declaracao.funcao, TipoFuncao.FUNÇÃO);
        return Promise.resolve(null);
    }

    visitarExpressaoFuncaoConstruto(declaracao: any): any {
        this.resolverFuncao(declaracao, TipoFuncao.FUNÇÃO);
        return null;
    }

    visitarDeclaracaoTente(declaracao: any): any {
        this.resolver(declaracao.caminhoTente);

        for (const bloco of declaracao.caminhoPegue) this.resolver(bloco.corpo);
        if (declaracao.caminhoSenao !== null) this.resolver(declaracao.caminhoSenao);
        if (declaracao.caminhoFinalmente !== null) this.resolver(declaracao.caminhoFinalmente);
    }

    visitarDeclaracaoClasse(declaracao: any): any {
        const enclosingClass = this.classeAtual;
        this.classeAtual = TipoClasse.CLASSE;

        this.declarar(declaracao.simbolo);
        this.definir(declaracao.simbolo);

        if (
            declaracao.superClasse !== null &&
            declaracao.simbolo.lexema === declaracao.superClasse.simbolo.lexema
        ) {
            const erro = new ErroResolvedor(
                declaracao.simbolo,
                'Uma classe não pode herdar de si mesma.'
            );
            this.erros.push(erro);
        }

        if (declaracao.superClasse !== null) {
            this.classeAtual = TipoClasse.SUBCLASSE;
            this.resolver(declaracao.superClasse);
        }

        if (declaracao.superClasse !== null) {
            this.inicioDoEscopo();
            this.escopos.topoDaPilha()['super'] = true;
        }

        this.inicioDoEscopo();
        this.escopos.topoDaPilha()['isto'] = true;

        const metodos = declaracao.metodos;
        for (let i = 0; i < metodos.length; i++) {
            let declaracao = TipoFuncao.METODO;

            if (metodos[i].simbolo.lexema === 'isto') {
                declaracao = TipoFuncao.CONSTRUTOR;
            }

            this.resolverFuncao(metodos[i].funcao, declaracao);
        }

        this.finalDoEscopo();

        if (declaracao.superClasse !== null) this.finalDoEscopo();

        this.classeAtual = enclosingClass;
        return null;
    }

    visitarExpressaoSuper(expressao: Super): any {
        if (this.classeAtual === TipoClasse.NENHUM) {
            const erro = new ErroResolvedor(
                expressao.simboloChave,
                "Não pode usar 'super' fora de uma classe."
            );
            this.erros.push(erro);
        } else if (this.classeAtual !== TipoClasse.SUBCLASSE) {
            const erro = new ErroResolvedor(
                expressao.simboloChave,
                "Não se usa 'super' numa classe sem SuperClasse."
            );
            this.erros.push(erro);
        }

        this.resolverLocal(expressao, expressao.simboloChave);
        return null;
    }

    visitarExpressaoAcessoMetodoOuPropriedade(expressao: AcessoMetodoOuPropriedade): any {
        this.resolver(expressao.objeto);
        return null;
    }

    visitarDeclaracaoDeExpressao(declaracao: Expressao): any {
        this.resolver(declaracao.expressao);
        return null;
    }

    visitarDeclaracaoSe(declaracao: Se): any {
        this.resolver(declaracao.condicao);
        this.resolver(declaracao.caminhoEntao);

        for (let i = 0; i < declaracao.caminhosSeSenao.length; i++) {
            this.resolver((declaracao.caminhosSeSenao[i] as any).condicao);
            this.resolver((declaracao.caminhosSeSenao[i] as any).branch);
        }

        if (declaracao.caminhoSenao !== null) this.resolver(declaracao.caminhoSenao);
        return null;
    }

    async visitarDeclaracaoImportar(declaracao: any): Promise<void> {
        this.resolver(declaracao.caminho);
    }

    async visitarDeclaracaoEscreva(declaracao: any): Promise<void> {
        this.resolver(declaracao.expressao);
    }

    visitarExpressaoRetornar(declaracao: any): any {
        if (this.funcaoAtual === TipoFuncao.NENHUM) {
            const erro = new ErroResolvedor(
                declaracao.simboloChave,
                'Não é possível retornar do código do escopo superior.'
            );
            this.erros.push(erro);
        }

        if (declaracao.valor !== null) {
            if (this.funcaoAtual === TipoFuncao.CONSTRUTOR) {
                const erro = new ErroResolvedor(
                    declaracao.simboloChave,
                    'Não pode retornar o valor do construtor.'
                );
                this.erros.push(erro);
            }
            this.resolver(declaracao.valor);
        }
        return null;
    }

    async visitarDeclaracaoEscolha(declaracao: any): Promise<void> {
        const enclosingType = this.cicloAtual;
        this.cicloAtual = TipoLoop.ESCOLHA;

        const caminhos = declaracao.caminhos;
        const caminhoPadrao = declaracao.caminhoPadrao;

        for (let i = 0; i < caminhos.length; i++) {
            this.resolver(caminhos[i]['declaracoes']);
        }

        if (caminhoPadrao !== null) this.resolver(caminhoPadrao['declaracoes']);

        this.cicloAtual = enclosingType;
    }

    visitarDeclaracaoEnquanto(declaracao: any): any {
        this.resolver(declaracao.condicao);
        this.resolver(declaracao.corpo);
        return null;
    }

    visitarDeclaracaoPara(declaracao: any): any {
        if (declaracao.inicializador !== null) {
            this.resolver(declaracao.inicializador);
        }

        if (declaracao.condicao !== null) {
            this.resolver(declaracao.condicao);
        }

        if (declaracao.incrementar !== null) {
            this.resolver(declaracao.incrementar);
        }

        const enclosingType = this.cicloAtual;
        this.cicloAtual = TipoLoop.ENQUANTO;
        this.resolver(declaracao.corpo);
        this.cicloAtual = enclosingType;

        return null;
    }

    visitarDeclaracaoFazer(declaracao: any): any {
        this.resolver(declaracao.condicaoEnquanto);

        const enclosingType = this.cicloAtual;
        this.cicloAtual = TipoLoop.FAZER;
        this.resolver(declaracao.caminhoFazer);
        this.cicloAtual = enclosingType;
        return null;
    }

    visitarExpressaoBinaria(expressao: any): any {
        this.resolver(expressao.esquerda);
        this.resolver(expressao.direita);
        return null;
    }

    visitarExpressaoDeChamada(expressao: any): any {
        this.resolver(expressao.entidadeChamada);

        const argumentos = expressao.argumentos;
        for (let i = 0; i < argumentos.length; i++) {
            this.resolver(argumentos[i]);
        }

        return null;
    }

    visitarExpressaoAgrupamento(expressao: any): any {
        this.resolver(expressao.expressao);
        return null;
    }

    visitarExpressaoDicionario(expressao: any): any {
        for (let i = 0; i < expressao.chaves.length; i++) {
            this.resolver(expressao.chaves[i]);
            this.resolver(expressao.valores[i]);
        }
        return null;
    }

    visitarExpressaoVetor(expressao: any): any {
        for (let i = 0; i < expressao.valores.length; i++) {
            this.resolver(expressao.valores[i]);
        }
        return null;
    }

    visitarExpressaoAcessoIndiceVariavel(expressao: any): any {
        this.resolver(expressao.entidadeChamada);
        this.resolver(expressao.indice);
        return null;
    }

    visitarExpressaoContinua(declaracao?: any): any {
        return null;
    }

    visitarExpressaoSustar(declaracao?: any): any {
        return null;
    }

    visitarExpressaoAtribuicaoPorIndice(expressao?: any): any {
        return null;
    }

    visitarExpressaoLiteral(expressao?: any): any {
        return null;
    }

    visitarExpressaoLogica(expressao?: any): any {
        this.resolver(expressao.esquerda);
        this.resolver(expressao.direita);
        return null;
    }

    visitarExpressaoUnaria(expressao?: any): any {
        this.resolver(expressao.operando);
        return null;
    }

    visitarExpressaoDefinirValor(expressao?: any): any {
        this.resolver(expressao.valor);
        this.resolver(expressao.objeto);
        return null;
    }

    visitarExpressaoIsto(expressao?: any): any {
        if (this.classeAtual == TipoClasse.NENHUM) {
            const erro = new ErroResolvedor(
                expressao.simboloChave,
                "Não pode usar 'isto' fora da classe."
            );
            this.erros.push(erro);
        }
        this.resolverLocal(expressao, expressao.simboloChave);
        return null;
    }

    async resolver(declaracoes: ConstrutoInterface | Declaracao | Declaracao[]): Promise<RetornoResolvedor> {
        if (Array.isArray(declaracoes)) {
            for (let i = 0; i < declaracoes.length; i++) {
                if (declaracoes[i] && declaracoes[i].aceitar) {
                    await declaracoes[i].aceitar(this);
                }
            }
        } else if (declaracoes) {
            await declaracoes.aceitar(this);
        }

        return {
            erros: this.erros,
            locais: this.locais,
        } as RetornoResolvedor;
    }

    async executarChamavel(_chamavel: any, _argumentos: any[]): Promise<any> {
        return Promise.reject(
            new Error('ResolvedorEguaClassico não suporta execução de chamáveis.')
        );
    }
}


