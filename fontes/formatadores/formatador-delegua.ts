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
    DefinirValor,
    Dicionario,
    Elvis,
    EnquantoComoConstruto,
    ExpressaoRegular,
    FazerComoConstruto,
    FimPara,
    FormatacaoEscrita,
    FuncaoConstruto,
    ImportarComoConstruto,
    Isto,
    Leia,
    ListaCompreensao,
    Literal,
    Logico,
    Morsa,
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
    Classe,
    Const,
    ConstMultiplo,
    Expressao,
    FuncaoDeclaracao,
    Enquanto,
    Escolha,
    Escreva,
    Fazer,
    Importar,
    Para,
    ParaCada,
    Se,
    Tente,
    Var,
    VarMultiplo,
    Bloco,
    Continua,
    EscrevaMesmaLinha,
    Retorna,
    Sustar,
    Declaracao,
    Falhar,
    CabecalhoPrograma,
    TendoComo,
    Comentario,
    TextoDocumentacao,
    Ajuda,
    Extensao,
    InterfaceDeclaracao,
} from '../declaracoes';
import { InicioAlgoritmo } from '../declaracoes/inicio-algoritmo';
import { ConstrutoInterface, VisitanteDeleguaInterface } from '../interfaces';
import { OpcoesFormatadorDeleguaInterface } from '../interfaces/formatador';
import { DelimitadorTextoFormatacao } from '../tipos';
import { ehUmCaractere } from '../interpretador/estruturas/caractere';

import tiposDeSimbolos from '../tipos-de-simbolos/delegua';

/**
 * O formatador de código Delégua.
 * Normalmente usado por IDEs, mas pode ser usado por linha de comando ou programaticamente.
 */
export class FormatadorDelegua implements VisitanteDeleguaInterface {
    indentacaoAtual: number;
    quebraLinha: string;
    tamanhoIndentacao: number;
    codigoFormatado: string;
    devePularLinha: boolean;
    deveIndentar: boolean;
    delimitadorTexto: DelimitadorTextoFormatacao;

    constructor(
        quebraLinha: string,
        tamanhoIndentacao: number = 4,
        opcoes: OpcoesFormatadorDeleguaInterface = {}
    ) {
        this.quebraLinha = quebraLinha;
        this.tamanhoIndentacao = tamanhoIndentacao;

        this.indentacaoAtual = 0;
        this.codigoFormatado = '';
        this.devePularLinha = true;
        this.deveIndentar = true;
        // Aspas simples são para caracteres, e aspas duplas para textos (issue #1537).
        this.delimitadorTexto = opcoes.delimitadorTexto || 'aspas-duplas';
    }

    visitarDeclaracaoAjuda(declaracao: Ajuda): Promise<any> | void {
        this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}ajuda(`;
        if (declaracao.elemento) {
            this.formatarDeclaracaoOuConstruto(declaracao.elemento);
        }
        this.codigoFormatado += `)${this.quebraLinha}`;
    }

    visitarDeclaracaoExtensao(declaracao: Extensao): Promise<any> | void {
        const global = declaracao.ehGlobal ? 'global ' : '';
        this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}extensão ${global}de ${declaracao.simboloTipo.lexema} {${this.quebraLinha}`;
        this.indentacaoAtual += this.tamanhoIndentacao;
        for (let metodo of declaracao.metodos) {
            this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}${metodo.simbolo.lexema}`;
            this.visitarExpressaoFuncaoConstruto(metodo.funcao);
        }
        this.indentacaoAtual -= this.tamanhoIndentacao;
        this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}}${this.quebraLinha}`;
    }

    visitarDeclaracaoInterface(declaracao: InterfaceDeclaracao): Promise<any> | void {
        this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}interface ${declaracao.simbolo.lexema} {${this.quebraLinha}`;
        this.indentacaoAtual += this.tamanhoIndentacao;
        for (let propriedade of declaracao.propriedades) {
            this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}${propriedade.nome.lexema}: ${
                propriedade.tipo || 'qualquer'
            }${this.quebraLinha}`;
        }
        for (let metodo of declaracao.metodos) {
            this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}${metodo.nome.lexema}(`;
            for (let parametro of metodo.parametros) {
                this.codigoFormatado += `${this.formatarParametro(parametro)}, `;
            }
            if (metodo.parametros.length > 0) {
                this.codigoFormatado = this.codigoFormatado.slice(0, -2);
            }
            this.codigoFormatado += `)`;
            if (metodo.tipoRetorno) {
                this.codigoFormatado += `: ${metodo.tipoRetorno}`;
            }
            this.codigoFormatado += this.quebraLinha;
        }
        this.indentacaoAtual -= this.tamanhoIndentacao;
        this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}}${this.quebraLinha}`;
    }

    visitarExpressaoAjuda(expressao: AjudaComoConstruto): Promise<any> | void {
        this.codigoFormatado += `ajuda(`;
        if (expressao.valor) {
            this.formatarDeclaracaoOuConstruto(expressao.valor);
        }
        this.codigoFormatado += `)`;
    }

    visitarExpressaoEnquanto(expressao: EnquantoComoConstruto): Promise<any> | void {
        this.codigoFormatado += `enquanto `;
        this.formatarDeclaracaoOuConstruto(expressao.condicao);
        this.codigoFormatado += ` {${this.quebraLinha}`;
        this.indentacaoAtual += this.tamanhoIndentacao;
        for (let declaracao of (expressao.corpo as Bloco).declaracoes) {
            this.formatarDeclaracaoOuConstruto(declaracao);
        }
        this.indentacaoAtual -= this.tamanhoIndentacao;
        this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}}`;
    }

    visitarExpressaoElvis(expressao: Elvis): Promise<any> | void {
        this.formatarDeclaracaoOuConstruto(expressao.esquerda);
        this.codigoFormatado += ` ?: `;
        this.formatarDeclaracaoOuConstruto(expressao.direita);
    }

    visitarExpressaoFazer(expressao: FazerComoConstruto): Promise<any> | void {
        this.codigoFormatado += `fazer {${this.quebraLinha}`;
        this.indentacaoAtual += this.tamanhoIndentacao;
        for (let declaracao of expressao.caminhoFazer.declaracoes) {
            this.formatarDeclaracaoOuConstruto(declaracao);
        }
        this.indentacaoAtual -= this.tamanhoIndentacao;
        this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}} enquanto `;
        this.formatarDeclaracaoOuConstruto(expressao.condicaoEnquanto);
    }

    visitarExpressaoListaCompreensao(listaCompreensao: ListaCompreensao): Promise<any> | void {
        this.codigoFormatado += `[`;
        this.formatarDeclaracaoOuConstruto(listaCompreensao.expressaoRetorno);
        this.codigoFormatado += ` para cada `;
        this.formatarDeclaracaoOuConstruto(listaCompreensao.paraCada.variavelIteracao);
        this.codigoFormatado += ` de `;
        this.formatarDeclaracaoOuConstruto(listaCompreensao.paraCada.vetorOuDicionario);
        this.codigoFormatado += `]`;
    }

    visitarExpressaoPara(expressao: ParaComoConstruto): Promise<any> | void {
        const comParenteses = expressao.comParenteses !== false;
        this.codigoFormatado += comParenteses ? `para (` : `para `;
        this.devePularLinha = false;
        if (expressao.inicializador) {
            if (Array.isArray(expressao.inicializador)) {
                this.deveIndentar = false;
                for (let declaracaoInicializador of expressao.inicializador) {
                    this.formatarDeclaracaoOuConstruto(declaracaoInicializador);
                }
                this.deveIndentar = true;
            } else {
                this.formatarDeclaracaoOuConstruto(expressao.inicializador);
            }
        }

        this.codigoFormatado += `; `;
        this.formatarDeclaracaoOuConstruto(expressao.condicao);
        this.codigoFormatado += `; `;
        this.formatarDeclaracaoOuConstruto(expressao.incrementar);
        this.devePularLinha = true;
        this.codigoFormatado += comParenteses ? `) {${this.quebraLinha}` : ` {${this.quebraLinha}`;
        this.indentacaoAtual += this.tamanhoIndentacao;
        for (let declaracao of (expressao.corpo as Bloco).declaracoes) {
            this.formatarDeclaracaoOuConstruto(declaracao);
        }
        this.indentacaoAtual -= this.tamanhoIndentacao;
        this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}}`;
    }

    visitarExpressaoParaCada(expressao: ParaCadaComoConstruto): Promise<any> | void {
        this.codigoFormatado += `para cada ${expressao.variavelIteracao} de `;
        this.formatarDeclaracaoOuConstruto(expressao.vetorOuDicionario);
        this.codigoFormatado += ` {${this.quebraLinha}`;
        this.indentacaoAtual += this.tamanhoIndentacao;
        for (let declaracao of (expressao.corpo as Bloco).declaracoes) {
            this.formatarDeclaracaoOuConstruto(declaracao);
        }
        this.indentacaoAtual -= this.tamanhoIndentacao;
        this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}}`;
    }

    visitarExpressaoSeTernario(expressao: SeTernario): Promise<any> | void {
        this.formatarDeclaracaoOuConstruto(expressao.condicao);
        this.codigoFormatado += ` ? `;
        this.formatarDeclaracaoOuConstruto(expressao.expressaoSe);
        this.codigoFormatado += ` : `;
        this.formatarDeclaracaoOuConstruto(expressao.expressaoSenao);
    }

    private obterDelimitadorTexto(expressao: Literal): "'" | '"' {
        // O delimitador define o tipo de um literal de uma letra: `'a'` é um
        // caractere, e `"a"` é um texto. Por isso, nesses casos, o delimitador
        // não depende da opção de formatação (issue #1537).
        if (expressao.tipo === 'caractere') {
            return "'";
        }

        if (typeof expressao.valor === 'string' && ehUmCaractere(expressao.valor)) {
            return '"';
        }

        if (this.delimitadorTexto === 'aspas-duplas') {
            return '"';
        }

        if (this.delimitadorTexto === 'preservar' && expressao.delimitadorTexto) {
            return expressao.delimitadorTexto;
        }

        return "'";
    }

    /* istanbul ignore next */
    visitarExpressaoTuplaN(expressao: TuplaN): Promise<any> | void {
        this.codigoFormatado += '(';
        this.formatarListaConstrutos(expressao.elementos);
        this.codigoFormatado += ')';
    }

    /**
     * Formata uma lista de construtos separados por vírgula.
     * Separadores vindos do avaliador sintático são ignorados, já que as
     * vírgulas são escritas aqui.
     */
    protected formatarListaConstrutos(construtos: ConstrutoInterface[]): void {
        const construtosSemSeparadores = construtos.filter(
            (construto) => !(construto instanceof Separador)
        );
        for (const [indice, construto] of construtosSemSeparadores.entries()) {
            if (indice > 0) {
                this.codigoFormatado += ', ';
            }

            this.formatarDeclaracaoOuConstruto(construto);
        }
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
    visitarExpressaoSeparador(expressao: Separador): Promise<any> | void {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    visitarExpressaoComentario(expressao: ComentarioComoConstruto): Promise<any> | void {
        throw new Error('Método não implementado.');
    }

    visitarExpressaoArgumentoReferenciaFuncao(expressao: ArgumentoReferenciaFuncao): void {
        this.codigoFormatado += expressao.simboloFuncao.lexema;
    }

    visitarExpressaoReferenciaFuncao(expressao: ReferenciaFuncao): void {
        this.codigoFormatado += expressao.simboloFuncao.lexema;
    }

    visitarExpressaoAcessoMetodo(expressao: AcessoMetodo): void {
        this.formatarDeclaracaoOuConstruto(expressao.objeto);
        this.codigoFormatado += '.';
        this.codigoFormatado += expressao.nomeMetodo;
    }

    visitarExpressaoAcessoPropriedade(expressao: AcessoPropriedade): void {
        this.formatarDeclaracaoOuConstruto(expressao.objeto);
        this.codigoFormatado += '.';
        this.codigoFormatado += expressao.nomePropriedade;
    }

    visitarDeclaracaoComentario(declaracao: Comentario): void | Promise<any> {
        if (declaracao.multilinha) {
            this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}/*${this.quebraLinha}`;

            for (let linhaConteudo of declaracao.conteudo as string[]) {
                this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}  ${linhaConteudo.replace(/\s+/g, ' ')}${
                    this.quebraLinha
                }`;
            }

            this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)} */${this.quebraLinha}`;
        } else {
            this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}// `;
            this.codigoFormatado += (declaracao.conteudo as string).replace(/\s+/g, ' ');
            this.codigoFormatado += `${this.quebraLinha}`;
        }
    }

    visitarDeclaracaoTendoComo(declaracao: TendoComo): void {
        this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}tendo `;
        this.formatarDeclaracaoOuConstruto(declaracao.inicializacaoVariavel);
        this.codigoFormatado += ` como ${declaracao.simboloVariavel.lexema} `;
        this.formatarDeclaracaoOuConstruto(declaracao.corpo);
    }

    /* istanbul ignore next */
    visitarDeclaracaoInicioAlgoritmo(declaracao: InicioAlgoritmo): Promise<any> {
        throw new Error('Método não implementado.');
    }

    /* istanbul ignore next */
    visitarDeclaracaoCabecalhoPrograma(declaracao: CabecalhoPrograma): Promise<any> {
        throw new Error('Método não implementado.');
    }

    visitarExpressaoTupla(expressao: Tupla): any {
        const propriedades = [
            'primeiro',
            'segundo',
            'terceiro',
            'quarto',
            'quinto',
            'sexto',
            'setimo',
            'oitavo',
            'nono',
            'decimo',
        ];
        const elementos = propriedades
            .map((propriedade) => (expressao as any)[propriedade])
            .filter((elemento) => elemento !== undefined);
        this.codigoFormatado += '[(';
        this.formatarListaConstrutos(elementos);
        this.codigoFormatado += ')]';
    }

    visitarDeclaracaoClasse(declaracao: Classe) {
        const modificador = declaracao.estrangeira
            ? 'estrangeira '
            : declaracao.abstrata
              ? 'abstrata '
              : '';
        this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}classe ${modificador}${declaracao.simbolo.lexema} {${
            this.quebraLinha
        }`;

        this.indentacaoAtual += this.tamanhoIndentacao;
        for (let propriedade of declaracao.propriedades) {
            this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}${propriedade.nome.lexema}: ${
                propriedade.tipo || 'qualquer'
            }${this.quebraLinha}`;
        }

        this.codigoFormatado += `${this.quebraLinha}`;

        for (let metodo of declaracao.metodos) {
            this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}${metodo.simbolo.lexema}`;
            if (declaracao.estrangeira) {
                // Métodos estrangeiros: emitir apenas a assinatura, sem corpo.
                this.codigoFormatado += `(`;
                for (let argumento of metodo.funcao.parametros) {
                    this.codigoFormatado += `${this.formatarParametro(argumento)}, `;
                }
                if (metodo.funcao.parametros.length > 0) {
                    this.codigoFormatado = this.codigoFormatado.slice(0, -2);
                }
                this.codigoFormatado += `)`;
                if (metodo.funcao.tipoExplicito && metodo.funcao.tipo) {
                    this.codigoFormatado += `: ${metodo.funcao.tipo}`;
                }
                this.codigoFormatado += this.quebraLinha;
            } else {
                this.visitarExpressaoFuncaoConstruto(metodo.funcao);
            }
        }

        this.indentacaoAtual -= this.tamanhoIndentacao;

        this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}}${this.quebraLinha}`;
    }

    visitarDeclaracaoConst(declaracao: Const): any {
        this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}constante ${declaracao.simbolo.lexema}`;
        if (declaracao.inicializador) {
            this.codigoFormatado += ` = `;
            this.formatarDeclaracaoOuConstruto(declaracao.inicializador);
        }

        if (this.devePularLinha) {
            this.codigoFormatado += this.quebraLinha;
        }
    }

    visitarDeclaracaoConstMultiplo(declaracao: ConstMultiplo): any {
        // TODO: Até então o código nunca passa por aqui, porque o avaliador sintático
        // converte `ConstMultiplo` em várias declarações `const`.
        // Talvez mudar a avaliação sintática para não fazer mais isso.
        console.log(declaracao);
    }

    visitarExpressaoDeAtribuicao(expressao: Atribuir) {
        if (
            expressao.valor instanceof Binario &&
            [
                tiposDeSimbolos.MAIS_IGUAL,
                tiposDeSimbolos.MENOS_IGUAL,
                tiposDeSimbolos.MULTIPLICACAO_IGUAL,
                tiposDeSimbolos.DIVISAO_IGUAL,
                tiposDeSimbolos.DIVISAO_INTEIRA_IGUAL,
                tiposDeSimbolos.MODULO_IGUAL,
                tiposDeSimbolos.EXPONENCIACAO_IGUAL,
            ].includes(expressao.valor.operador.tipo)
        ) {
            this.visitarExpressaoBinaria(expressao.valor);
        } else {
            this.formatarDeclaracaoOuConstruto(expressao.alvo);
            this.codigoFormatado += ` = `;
            this.formatarDeclaracaoOuConstruto(expressao.valor);
        }

        if (this.devePularLinha) {
            this.codigoFormatado += `${this.quebraLinha}`;
        }
    }

    visitarExpressaoAtribuicaoMultipla(expressao: AtribuicaoMultipla) {
        expressao.alvos.forEach((alvo, indice) => {
            if (indice > 0) this.codigoFormatado += ', ';
            this.formatarDeclaracaoOuConstruto(alvo);
        });
        this.codigoFormatado += ' = ';
        expressao.valores.forEach((valor, indice) => {
            if (indice > 0) this.codigoFormatado += ', ';
            this.formatarDeclaracaoOuConstruto(valor);
        });

        if (this.devePularLinha) {
            this.codigoFormatado += `${this.quebraLinha}`;
        }
    }

    visitarDeclaracaoDeExpressao(declaracao: Expressao) {
        this.codigoFormatado += ' '.repeat(this.indentacaoAtual);
        this.formatarDeclaracaoOuConstruto(declaracao.expressao);
        if (!this.codigoFormatado.endsWith(this.quebraLinha)) {
            this.codigoFormatado += this.quebraLinha;
        }
    }

    visitarDeclaracaoDefinicaoFuncao(declaracao: FuncaoDeclaracao) {
        this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}função `;
        if (declaracao.simbolo) {
            this.codigoFormatado += `${declaracao.simbolo.lexema}`;
        }

        this.visitarExpressaoFuncaoConstruto(declaracao.funcao);
    }

    visitarDeclaracaoEnquanto(declaracao: Enquanto) {
        this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}enquanto `;
        this.formatarDeclaracaoOuConstruto(declaracao.condicao);
        this.codigoFormatado += ` {${this.quebraLinha}`;
        this.indentacaoAtual += this.tamanhoIndentacao;
        for (let declaracaoBloco of (declaracao.corpo as Bloco).declaracoes) {
            this.formatarDeclaracaoOuConstruto(declaracaoBloco);
        }
        this.indentacaoAtual -= this.tamanhoIndentacao;
        this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}}${this.quebraLinha}`;
    }

    visitarDeclaracaoEscolha(declaracao: Escolha) {
        this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}escolha `;
        this.formatarDeclaracaoOuConstruto(declaracao.identificadorOuLiteral);
        this.codigoFormatado += ` {${this.quebraLinha}`;

        this.indentacaoAtual += this.tamanhoIndentacao;
        for (let caminho of declaracao.caminhos) {
            for (let declaracoes of caminho.condicoes) {
                this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}caso `;
                this.formatarDeclaracaoOuConstruto(declaracoes);
                this.codigoFormatado += ':';
                this.codigoFormatado += this.quebraLinha;
            }

            for (let declaracoes of caminho.declaracoes) {
                this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}`;
                this.formatarDeclaracaoOuConstruto(declaracoes);
            }
        }

        for (let padrao of declaracao.caminhoPadrao.declaracoes) {
            this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}padrao:`;
            this.codigoFormatado += this.quebraLinha;
            this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}`;
            this.formatarDeclaracaoOuConstruto(padrao);
        }

        this.indentacaoAtual -= this.tamanhoIndentacao;

        this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}}${this.quebraLinha}`;
    }

    visitarDeclaracaoEscreva(declaracao: Escreva) {
        this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}escreva(`;
        for (let argumento of declaracao.argumentos) {
            this.formatarDeclaracaoOuConstruto(argumento);
            this.codigoFormatado += ', ';
        }

        if (declaracao.argumentos.length > 0) {
            this.codigoFormatado = this.codigoFormatado.slice(0, -2);
        }

        this.codigoFormatado += `)${this.quebraLinha}`;
    }

    visitarDeclaracaoFazer(declaracao: Fazer) {
        this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}fazer {${this.quebraLinha}`;
        this.indentacaoAtual += this.tamanhoIndentacao;
        for (let declaracaoBloco of declaracao.caminhoFazer.declaracoes) {
            this.formatarDeclaracaoOuConstruto(declaracaoBloco);
        }

        this.indentacaoAtual -= this.tamanhoIndentacao;
        this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}} enquanto `;
        this.formatarDeclaracaoOuConstruto(declaracao.condicaoEnquanto);
        this.codigoFormatado += `${this.quebraLinha}`;
    }

    visitarDeclaracaoImportar(declaracao: Importar) {
        const indentacao = ' '.repeat(this.indentacaoAtual);
        const elementos = declaracao.elementosImportacao || [];
        if (!declaracao.simboloTudo && elementos.length === 0) {
            this.codigoFormatado += `${indentacao}importar(`;
            this.formatarDeclaracaoOuConstruto(declaracao.caminho);
            this.codigoFormatado += `)`;
            return;
        }

        this.codigoFormatado += declaracao.simboloTudo
            ? `${indentacao}importar tudo como ${declaracao.simboloTudo.lexema} de `
            : `${indentacao}importar { ${elementos.map((e) => e.lexema).join(', ')} } de `;
        this.formatarDeclaracaoOuConstruto(declaracao.caminho);
        if (declaracao.paraReexportacao) {
            this.codigoFormatado += ` para re-exportacao`;
        }
        this.codigoFormatado += this.quebraLinha;
    }

    visitarDeclaracaoPara(declaracao: Para): any {
        const comParenteses = declaracao.comParenteses !== false;
        this.codigoFormatado += comParenteses
            ? `${' '.repeat(this.indentacaoAtual)}para (`
            : `${' '.repeat(this.indentacaoAtual)}para `;
        this.devePularLinha = false;
        if (declaracao.inicializador) {
            if (Array.isArray(declaracao.inicializador)) {
                this.deveIndentar = false;
                for (let declaracaoInicializador of declaracao.inicializador) {
                    this.formatarDeclaracaoOuConstruto(declaracaoInicializador);
                }
                this.deveIndentar = true;
            } else {
                this.formatarDeclaracaoOuConstruto(declaracao.inicializador);
            }
        }

        this.codigoFormatado += `; `;
        this.formatarDeclaracaoOuConstruto(declaracao.condicao);

        this.codigoFormatado += `; `;
        this.formatarDeclaracaoOuConstruto(declaracao.incrementar);
        this.devePularLinha = true;
        this.codigoFormatado += comParenteses ? `) {${this.quebraLinha}` : ` {${this.quebraLinha}`;

        this.indentacaoAtual += this.tamanhoIndentacao;
        for (let declaracaoBloco of declaracao.corpo.declaracoes) {
            this.formatarDeclaracaoOuConstruto(declaracaoBloco);
        }

        this.indentacaoAtual -= this.tamanhoIndentacao;

        this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}}${this.quebraLinha}`;
    }

    visitarDeclaracaoParaCada(declaracao: ParaCada): any {
        this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}para cada `;
        this.formatarDeclaracaoOuConstruto(declaracao.variavelIteracao);
        this.codigoFormatado += ` em `;
        this.formatarDeclaracaoOuConstruto(declaracao.vetorOuDicionario);
        this.codigoFormatado += ' ';
        this.visitarExpressaoBloco(declaracao.corpo);
    }

    visitarDeclaracaoSe(declaracao: Se) {
        this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}se `;
        this.formatarDeclaracaoOuConstruto(declaracao.condicao);
        this.codigoFormatado += ` {${this.quebraLinha}`;

        this.indentacaoAtual += this.tamanhoIndentacao;
        for (let declaracaoBloco of (declaracao.caminhoEntao as Bloco).declaracoes) {
            this.formatarDeclaracaoOuConstruto(declaracaoBloco);
        }

        this.indentacaoAtual -= this.tamanhoIndentacao;
        if (declaracao.caminhoSenao) {
            this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}} senão `;
            this.formatarDeclaracaoOuConstruto(declaracao.caminhoSenao);
        } else {
            this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}}${this.quebraLinha}`;
        }
    }

    visitarDeclaracaoTente(declaracao: Tente) {
        this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}tente {${this.quebraLinha}`;
        this.indentacaoAtual += this.tamanhoIndentacao;
        for (let declaracaoBloco of declaracao.caminhoTente) {
            this.formatarDeclaracaoOuConstruto(declaracaoBloco);
        }

        this.indentacaoAtual -= this.tamanhoIndentacao;

        for (const bloco of declaracao.caminhoPegue) {
            let cabecalho = '} pegue';
            if (bloco.parametro) {
                cabecalho += bloco.tipoExcecao
                    ? ` (${bloco.parametro.lexema}: ${bloco.tipoExcecao.lexema})`
                    : ` (${bloco.parametro.lexema})`;
            }
            this.codigoFormatado += `${cabecalho} {${this.quebraLinha}`;
            this.indentacaoAtual += this.tamanhoIndentacao;
            for (let declaracaoBloco of bloco.corpo) {
                this.formatarDeclaracaoOuConstruto(declaracaoBloco);
            }
            this.indentacaoAtual -= this.tamanhoIndentacao;
        }

        if (declaracao.caminhoFinalmente) {
            this.codigoFormatado += `} finalmente {${this.quebraLinha}`;
            this.indentacaoAtual += this.tamanhoIndentacao;
            for (let declaracaoBloco of declaracao.caminhoFinalmente) {
                this.formatarDeclaracaoOuConstruto(declaracaoBloco);
            }
            this.indentacaoAtual -= this.tamanhoIndentacao;
        }

        this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}}${this.quebraLinha}`;
    }

    visitarDeclaracaoVar(declaracao: Var): any {
        if (this.deveIndentar) {
            this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}`;
        }

        this.codigoFormatado += `var ${declaracao.simbolo.lexema}`;

        if (declaracao.tipoExplicito && declaracao.tipo) {
            this.codigoFormatado += `: ${declaracao.tipo}`;
        }

        if (declaracao.inicializador) {
            this.codigoFormatado += ` = `;
            this.formatarDeclaracaoOuConstruto(declaracao.inicializador);
        }

        if (this.devePularLinha) {
            this.codigoFormatado += this.quebraLinha;
        }
    }

    visitarDeclaracaoVarMultiplo(declaracao: VarMultiplo): any {
        // TODO: Até então o código nunca passa por aqui, porque o avaliador sintático
        // converte `VarMultiplo` em várias declarações `var`.
        // Talvez mudar a avaliação sintática para não fazer mais isso.
        console.log(declaracao);
    }

    visitarExpressaoAcessoIndiceVariavel(expressao: AcessoIndiceVariavel) {
        this.formatarDeclaracaoOuConstruto(expressao.entidadeChamada);
        this.codigoFormatado += `[`;
        this.formatarDeclaracaoOuConstruto(expressao.indice);
        this.codigoFormatado += `]`;
    }

    visitarExpressaoAcessoMetodoOuPropriedade(expressao: AcessoMetodoOuPropriedade) {
        this.formatarDeclaracaoOuConstruto(expressao.objeto);
        this.codigoFormatado += '.';
        this.codigoFormatado += expressao.simbolo.lexema;
    }

    visitarExpressaoAgrupamento(expressao: Agrupamento): any {
        this.codigoFormatado += '(';
        this.formatarDeclaracaoOuConstruto(expressao.expressao);
        this.codigoFormatado += ')';
    }

    visitarExpressaoAtribuicaoPorIndice(expressao: AtribuicaoPorIndice): any {
        this.formatarDeclaracaoOuConstruto(expressao.objeto);
        this.codigoFormatado += '[';
        this.formatarDeclaracaoOuConstruto(expressao.indice);
        this.codigoFormatado += '] = ';
        this.formatarDeclaracaoOuConstruto(expressao.valor);
        this.codigoFormatado += this.quebraLinha;
    }

    visitarExpressaoAtribuicaoPorIndicesMatriz(expressao: any): Promise<any> {
        // Implementar somente para VisuAlg que tem atribuição diferente de Delégua - matriz[1, 2] = 1
        throw new Error('Método não implementado.');
    }

    visitarExpressaoAcessoElementoMatriz(expressao: any) {
        // Implementar somente para VisuAlg que tem acesso ao elemento da matriz diferente de Delégua - var valor = matriz[1, 2]
        throw new Error('Método não implementado.');
    }

    visitarExpressaoBinaria(expressao: Binario) {
        this.formatarDeclaracaoOuConstruto(expressao.esquerda);
        switch (expressao.operador.tipo) {
            case tiposDeSimbolos.ADICAO:
                this.codigoFormatado += ` + `;
                break;
            case tiposDeSimbolos.DIFERENTE:
                this.codigoFormatado += ` != `;
                break;
            case tiposDeSimbolos.DIVISAO:
                this.codigoFormatado += ` / `;
                break;
            case tiposDeSimbolos.DIVISAO_IGUAL:
                this.codigoFormatado += ` /= `;
                break;
            case tiposDeSimbolos.DIVISAO_INTEIRA:
                this.codigoFormatado += ` \\ `;
                break;
            case tiposDeSimbolos.DIVISAO_INTEIRA_IGUAL:
                this.codigoFormatado += ` \\= `;
                break;
            case tiposDeSimbolos.EXPONENCIACAO:
                this.codigoFormatado += ` ** `;
                break;
            case tiposDeSimbolos.EXPONENCIACAO_IGUAL:
                this.codigoFormatado += ` **= `;
                break;
            case tiposDeSimbolos.IGUAL_IGUAL:
                this.codigoFormatado += ` == `;
                break;
            case tiposDeSimbolos.MAIOR:
                this.codigoFormatado += ` > `;
                break;
            case tiposDeSimbolos.MAIOR_IGUAL:
                this.codigoFormatado += ` >= `;
                break;
            case tiposDeSimbolos.MAIS_IGUAL:
                this.codigoFormatado += ` += `;
                break;
            case tiposDeSimbolos.MENOR:
                this.codigoFormatado += ` < `;
                break;
            case tiposDeSimbolos.MENOR_IGUAL:
                this.codigoFormatado += ` <= `;
                break;
            case tiposDeSimbolos.MENOS_IGUAL:
                this.codigoFormatado += ` -= `;
                break;
            case tiposDeSimbolos.MODULO:
                this.codigoFormatado += ` % `;
                break;
            case tiposDeSimbolos.MODULO_IGUAL:
                this.codigoFormatado += ` %= `;
                break;
            case tiposDeSimbolos.MULTIPLICACAO:
                this.codigoFormatado += ` * `;
                break;
            case tiposDeSimbolos.MULTIPLICACAO_IGUAL:
                this.codigoFormatado += ` * `;
                break;
            case tiposDeSimbolos.SUBTRACAO:
                this.codigoFormatado += ` - `;
                break;
        }

        this.formatarDeclaracaoOuConstruto(expressao.direita);
    }

    private formatarBlocoOuVetorDeclaracoes(declaracoes: Declaracao[]) {
        this.codigoFormatado += `{${this.quebraLinha}`;
        this.indentacaoAtual += this.tamanhoIndentacao;
        for (let declaracaoBloco of declaracoes) {
            this.formatarDeclaracaoOuConstruto(declaracaoBloco);
        }

        this.indentacaoAtual -= this.tamanhoIndentacao;
        this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}}${this.quebraLinha}`;
    }

    visitarExpressaoBloco(declaracao: Bloco): any {
        this.formatarBlocoOuVetorDeclaracoes(declaracao.declaracoes);
    }

    visitarExpressaoContinua(declaracao?: Continua): any {
        this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}continua${this.quebraLinha}`;
    }

    visitarExpressaoDeChamada(expressao: Chamada) {
        // `retorna { campo: valor }`: reproduz a forma escrita, não a construção.
        if (expressao.literalEstruturado) {
            const { campos, valores } = expressao.literalEstruturado;
            this.codigoFormatado += `{`;
            for (let i = 0; i < campos.length; i++) {
                this.codigoFormatado += `${campos[i].lexema}: `;
                this.formatarDeclaracaoOuConstruto(valores[i]);
                if (i < campos.length - 1) {
                    this.codigoFormatado += `, `;
                }
            }
            this.codigoFormatado += `}`;
            return;
        }

        this.formatarDeclaracaoOuConstruto(expressao.entidadeChamada);
        this.codigoFormatado += '(';
        for (let argumento of expressao.argumentos) {
            this.formatarDeclaracaoOuConstruto(argumento);
            this.codigoFormatado += ', ';
        }

        if (expressao.argumentos.length > 0) {
            this.codigoFormatado = this.codigoFormatado.slice(0, -2);
        }

        this.codigoFormatado += ')';
    }

    visitarExpressaoDefinirValor(expressao: DefinirValor) {
        this.formatarDeclaracaoOuConstruto(expressao.objeto);
        this.codigoFormatado += `.${expressao.nome.lexema} = `;
        this.formatarDeclaracaoOuConstruto(expressao.valor);
        this.codigoFormatado += `${this.quebraLinha}`;
    }

    visitarExpressaoDeVariavel(expressao: Variavel) {
        this.codigoFormatado += expressao.simbolo.lexema;
    }

    visitarExpressaoDicionario(expressao: Dicionario) {
        if (expressao.chaves.length === 0) {
            this.codigoFormatado += `{}`;
            return;
        }

        this.codigoFormatado += `{${this.quebraLinha}`;
        this.indentacaoAtual += this.tamanhoIndentacao;
        for (let i = 0; i < expressao.chaves.length; i++) {
            this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}`;
            // Verificar se é spread
            if (expressao.esSpread && expressao.esSpread[i]) {
                this.codigoFormatado += `**`;
                this.formatarDeclaracaoOuConstruto(expressao.valores[i]);
            } else {
                this.formatarDeclaracaoOuConstruto(expressao.chaves[i]);
                this.codigoFormatado += `: `;
                this.formatarDeclaracaoOuConstruto(expressao.valores[i]);
            }
            if (i < expressao.chaves.length - 1) {
                this.codigoFormatado += `,`;
            }
            this.codigoFormatado += `${this.quebraLinha}`;
        }

        this.indentacaoAtual -= this.tamanhoIndentacao;
        this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}}`;
    }

    visitarExpressaoExpressaoRegular(expressao: ExpressaoRegular): any {
        this.codigoFormatado += `||${expressao.valor}||`;
    }

    visitarDeclaracaoEscrevaMesmaLinha(declaracao: EscrevaMesmaLinha) {
        throw new Error('Método não implementado.');
    }

    visitarExpressaoFalhar(expressao: Falhar): any {
        this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}falhar`;
        if (expressao.explicacao) {
            this.codigoFormatado += ` `;
            this.formatarDeclaracaoOuConstruto(expressao.explicacao);
        }

        this.codigoFormatado += `${this.quebraLinha}`;
    }

    visitarExpressaoFimPara(declaracao: FimPara) {
        throw new Error('Método não implementado.');
    }

    visitarExpressaoFormatacaoEscrita(declaracao: FormatacaoEscrita) {
        throw new Error('Método não implementado.');
    }

    visitarExpressaoFuncaoConstruto(expressao: FuncaoConstruto) {
        this.codigoFormatado += `(`;
        for (let argumento of expressao.parametros) {
            this.codigoFormatado += `${this.formatarParametro(argumento)}, `;
        }

        if (expressao.parametros.length > 0) {
            this.codigoFormatado = this.codigoFormatado.slice(0, -2);
        }

        this.codigoFormatado += `)`;
        if (expressao.tipoExplicito && expressao.tipo) {
            this.codigoFormatado += `: ${expressao.tipo}`;
        }

        this.codigoFormatado += ' ';
        this.formatarBlocoOuVetorDeclaracoes(expressao.corpo);
    }

    private formatarParametro(parametro: { nome: { lexema: string }; tipoDado?: string }): string {
        if (parametro.tipoDado) {
            return `${parametro.nome.lexema}: ${parametro.tipoDado}`;
        }

        return parametro.nome.lexema;
    }

    visitarExpressaoImportar(expressao: ImportarComoConstruto) {
        this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}importar(`;
        this.formatarDeclaracaoOuConstruto(expressao.caminho);
        this.codigoFormatado += `)`;
    }

    visitarExpressaoIsto(expressao: Isto) {
        this.codigoFormatado += `isto`;
    }

    visitarExpressaoLeia(expressao: Leia): any {
        this.codigoFormatado += `leia(`;
        for (let argumento of expressao.argumentos) {
            this.formatarDeclaracaoOuConstruto(argumento);
            this.codigoFormatado += `, `;
        }

        if (expressao.argumentos.length > 0) {
            this.codigoFormatado = this.codigoFormatado.slice(0, -2);
        }

        this.codigoFormatado += `)`;
    }

    visitarExpressaoLiteral(expressao: Literal): void {
        if (typeof expressao.valor === 'string') {
            const delimitador = this.obterDelimitadorTexto(expressao);
            let valorTexto = (expressao.valor as string)
                .replace(/\\/g, '\\\\')
                .replace(/\r/g, '\\r')
                .replace(/\n/g, '\\n')
                .replace(/\t/g, '\\t');

            if (delimitador === "'") {
                valorTexto = valorTexto.replace(/'/g, "\\'");
            } else {
                valorTexto = valorTexto.replace(/"/g, '\\"');
            }

            this.codigoFormatado += `${delimitador}${valorTexto}${delimitador}`;
            return;
        }

        if (['logico', 'lógico'].includes(expressao.tipo)) {
            this.codigoFormatado += `${expressao.valor ? 'verdadeiro' : 'falso'}`;
            return;
        }

        if (expressao.valor === null) {
            this.codigoFormatado += 'nulo';
            return;
        }

        this.codigoFormatado += expressao.valor;
    }

    visitarExpressaoLogica(expressao: Logico) {
        this.formatarDeclaracaoOuConstruto(expressao.esquerda);
        switch (expressao.operador.tipo) {
            case tiposDeSimbolos.E:
                this.codigoFormatado += ` e `;
                break;
            case tiposDeSimbolos.EM:
                this.codigoFormatado += ` em `;
                break;
            case tiposDeSimbolos.OU:
                this.codigoFormatado += ` ou `;
                break;
        }

        this.formatarDeclaracaoOuConstruto(expressao.direita);
    }

    visitarExpressaoRetornar(declaracao: Retorna): any {
        this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}retorna`;
        if (declaracao.valor) {
            this.codigoFormatado += ` `;
            if (declaracao.valor.constructor === FuncaoConstruto) {
                this.codigoFormatado += `função`;
            }

            this.formatarDeclaracaoOuConstruto(declaracao.valor);
        }

        this.codigoFormatado += `${this.quebraLinha}`;
    }

    visitarExpressaoSuper(expressao: Super) {
        this.codigoFormatado += `super`;
    }

    visitarExpressaoSustar(declaracao?: Sustar): any {
        this.codigoFormatado += `${' '.repeat(this.indentacaoAtual)}sustar${this.quebraLinha}`;
    }

    visitarExpressaoTipoDe(expressao: TipoDe): any {
        this.codigoFormatado += `tipo de `;
        this.formatarDeclaracaoOuConstruto(expressao.valor);
    }

    visitarExpressaoUnaria(expressao: Unario) {
        let operador: string = '';
        switch (expressao.operador.tipo) {
            case tiposDeSimbolos.INCREMENTAR:
                operador = `++`;
                break;
            case tiposDeSimbolos.DECREMENTAR:
                operador = `--`;
                break;
            case tiposDeSimbolos.NEGACAO:
                operador = `!`;
                break;
            case tiposDeSimbolos.NAO:
                operador = `não `;
                break;
            case tiposDeSimbolos.SUBTRACAO:
                operador = `-`;
                break;
        }

        switch (expressao.incidenciaOperador) {
            case 'ANTES':
                this.codigoFormatado += operador;
                this.formatarDeclaracaoOuConstruto(expressao.operando);
                break;
            case 'DEPOIS':
                this.formatarDeclaracaoOuConstruto(expressao.operando);
                this.codigoFormatado += operador;
                break;
        }
    }

    visitarExpressaoVetor(expressao: Vetor): void {
        this.codigoFormatado += '[';
        this.formatarListaConstrutos(expressao.valores);
        this.codigoFormatado += ']';
    }

    formatarDeclaracaoOuConstruto(declaracaoOuConstruto: Declaracao | ConstrutoInterface): void {
        switch (declaracaoOuConstruto.constructor) {
            case AcessoIndiceVariavel:
                this.visitarExpressaoAcessoIndiceVariavel(
                    declaracaoOuConstruto as AcessoIndiceVariavel
                );
                break;
            case AcessoMetodo:
                this.visitarExpressaoAcessoMetodo(declaracaoOuConstruto as AcessoMetodo);
                break;
            case AcessoPropriedade:
                this.visitarExpressaoAcessoPropriedade(declaracaoOuConstruto as AcessoPropriedade);
                break;
            case AcessoMetodoOuPropriedade:
                this.visitarExpressaoAcessoMetodoOuPropriedade(
                    declaracaoOuConstruto as AcessoMetodoOuPropriedade
                );
                break;
            case Agrupamento:
                this.visitarExpressaoAgrupamento(declaracaoOuConstruto as Agrupamento);
                break;
            case ArgumentoReferenciaFuncao:
                this.visitarExpressaoArgumentoReferenciaFuncao(
                    declaracaoOuConstruto as ArgumentoReferenciaFuncao
                );
                break;
            case AtribuicaoMultipla:
                this.visitarExpressaoAtribuicaoMultipla(declaracaoOuConstruto as AtribuicaoMultipla);
                break;
            case AtribuicaoPorIndice:
                this.visitarExpressaoAtribuicaoPorIndice(
                    declaracaoOuConstruto as AtribuicaoPorIndice
                );
                break;
            case Atribuir:
                this.visitarExpressaoDeAtribuicao(declaracaoOuConstruto as Atribuir);
                break;
            case Binario:
                this.visitarExpressaoBinaria(declaracaoOuConstruto as Binario);
                break;
            case Bloco:
                this.visitarExpressaoBloco(declaracaoOuConstruto as Bloco);
                break;
            case Chamada:
                this.visitarExpressaoDeChamada(declaracaoOuConstruto as Chamada);
                break;
            case Classe:
                this.visitarDeclaracaoClasse(declaracaoOuConstruto as Classe);
                break;
            case Comentario:
                this.visitarDeclaracaoComentario(declaracaoOuConstruto as Comentario);
                break;
            case Continua:
                this.visitarExpressaoContinua(declaracaoOuConstruto as Continua);
                break;
            case DefinirValor:
                this.visitarExpressaoDefinirValor(declaracaoOuConstruto as DefinirValor);
                break;
            case Dicionario:
                this.visitarExpressaoDicionario(declaracaoOuConstruto as Dicionario);
                break;
            case Escolha:
                this.visitarDeclaracaoEscolha(declaracaoOuConstruto as Escolha);
                break;
            case Enquanto:
                this.visitarDeclaracaoEnquanto(declaracaoOuConstruto as Enquanto);
                break;
            case Extensao:
                this.visitarDeclaracaoExtensao(declaracaoOuConstruto as Extensao);
                break;
            case Escreva:
                this.visitarDeclaracaoEscreva(declaracaoOuConstruto as Escreva);
                break;
            case Expressao:
                this.visitarDeclaracaoDeExpressao(declaracaoOuConstruto as Expressao);
                break;
            case ExpressaoRegular:
                this.visitarExpressaoExpressaoRegular(declaracaoOuConstruto as ExpressaoRegular);
                break;
            case Falhar:
                this.visitarExpressaoFalhar(declaracaoOuConstruto as Falhar);
                break;
            case Fazer:
                this.visitarDeclaracaoFazer(declaracaoOuConstruto as Fazer);
                break;
            case FuncaoConstruto:
                // Função anônima usada como expressão.
                this.codigoFormatado += 'função';
                this.visitarExpressaoFuncaoConstruto(declaracaoOuConstruto as FuncaoConstruto);
                break;
            case FuncaoDeclaracao:
                this.visitarDeclaracaoDefinicaoFuncao(declaracaoOuConstruto as FuncaoDeclaracao);
                break;
            case Importar:
                this.visitarDeclaracaoImportar(declaracaoOuConstruto as Importar);
                break;
            case InterfaceDeclaracao:
                this.visitarDeclaracaoInterface(declaracaoOuConstruto as InterfaceDeclaracao);
                break;
            case ImportarComoConstruto:
                this.visitarExpressaoImportar(declaracaoOuConstruto as ImportarComoConstruto);
                break;
            case Isto:
                this.visitarExpressaoIsto(declaracaoOuConstruto as Isto);
                break;
            case Leia:
                this.visitarExpressaoLeia(declaracaoOuConstruto as Leia);
                break;
            case Literal:
                this.visitarExpressaoLiteral(declaracaoOuConstruto as Literal);
                break;
            case Logico:
                this.visitarExpressaoLogica(declaracaoOuConstruto as Logico);
                break;
            case Para:
                this.visitarDeclaracaoPara(declaracaoOuConstruto as Para);
                break;
            case ParaCada:
                this.visitarDeclaracaoParaCada(declaracaoOuConstruto as ParaCada);
                break;
            case ReferenciaFuncao:
                this.visitarExpressaoReferenciaFuncao(declaracaoOuConstruto as ReferenciaFuncao);
                break;
            case Retorna:
                this.visitarExpressaoRetornar(declaracaoOuConstruto as Retorna);
                break;
            case Se:
                this.visitarDeclaracaoSe(declaracaoOuConstruto as Se);
                break;
            case Super:
                this.visitarExpressaoSuper(declaracaoOuConstruto as Super);
                break;
            case Sustar:
                this.visitarExpressaoSustar(declaracaoOuConstruto as Sustar);
                break;
            case TendoComo:
                this.visitarDeclaracaoTendoComo(declaracaoOuConstruto as TendoComo);
                break;
            case Tente:
                this.visitarDeclaracaoTente(declaracaoOuConstruto as Tente);
                break;
            case TipoDe:
                this.visitarExpressaoTipoDe(declaracaoOuConstruto as TipoDe);
                break;
            case Unario:
                this.visitarExpressaoUnaria(declaracaoOuConstruto as Unario);
                break;
            case Const:
                this.visitarDeclaracaoConst(declaracaoOuConstruto as Const);
                break;
            case Var:
                this.visitarDeclaracaoVar(declaracaoOuConstruto as Var);
                break;
            case Variavel:
                this.visitarExpressaoDeVariavel(declaracaoOuConstruto as Variavel);
                break;
            case Vetor:
                this.visitarExpressaoVetor(declaracaoOuConstruto as Vetor);
                break;
            default:
                // Demais construtos (tuplas, ternários, compreensões de lista, etc.)
                // são resolvidos pelo seu próprio método `aceitar`.
                // Os métodos de visita do formatador são síncronos, mas `aceitar` pode
                // devolver uma promessa. Erros de construtos não suportados são ignorados,
                // como já acontecia antes com construtos desconhecidos.
                Promise.resolve(declaracaoOuConstruto.aceitar(this)).catch(() => {});
                break;
        }
    }

    /**
     * Devolve código formatado de acordo com os símbolos encontrados.
     * @param {Declaracao[]} declaracoes Um vetor de declarações.
     * @returns Código Delégua formatado.
     */
    formatar(declaracoes: Declaracao[]): string {
        this.codigoFormatado = '';
        this.indentacaoAtual = 0;

        for (let declaracao of declaracoes) {
            this.formatarDeclaracaoOuConstruto(declaracao);
        }

        return this.codigoFormatado;
    }
}
