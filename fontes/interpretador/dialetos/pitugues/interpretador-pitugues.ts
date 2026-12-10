import {
    AcessoMetodo,
    AcessoMetodoOuPropriedade,
    AcessoIntervaloVariavel,
    TuplaN,
    Literal,
    AtribuicaoPorIndice,
    AcessoIndiceVariavel,
    TipoDe,
    Dupla,
    Variavel,
    Atribuir,
    DefinirValor,
    AcessoPropriedade,
    Morsa,
    Bote,
    Chamada,
    ImportarComoConstruto
} from '../../../construtos';
import { Interpretador } from '../../interpretador';
import { ErroEmTempoDeExecucao } from '../../../excecoes';
import { EspacoMemoria } from '../../espaco-memoria';
import { encadear } from '../../encadear';

import { Classe, Declaracao, Importar, ParaCada, Retorna } from '../../../declaracoes';
import { inferirTipoVariavel } from '../../../inferenciador';
import { ContinuarQuebra, Quebra, SustarQuebra, RetornoQuebra } from '../../../quebras';
import { PilhaEscoposExecucaoPitugues } from './pilha-escopos-execucao-pitugues';
import { DeleguaModulo, DescritorTipoClasse, FuncaoPadrao } from '../../estruturas';

import * as bibliotecaGlobalPitugues from '../../../bibliotecas/dialetos/pitugues/biblioteca-global';
import * as comum from './comum';
import { RegistroTestes } from '../../../bibliotecas/testes/registro-testes';
import { construirModuloDeTestes } from '../../../bibliotecas/testes/modulo-testes';

export class InterpretadorPitugues extends Interpretador {
    // Textos em vetores são escritos entre aspas simples, como no Python.
    protected override delimitadorTextoEmVetor = "'";

    constructor(
        diretorioBase: string,
        performance = false,
        funcaoDeRetorno: Function = null,
        funcaoDeRetornoMesmaLinha: Function = null
    ) {
        super(diretorioBase, performance, funcaoDeRetorno, funcaoDeRetornoMesmaLinha);
        // Substituir a pilha compartilhada de Delégua pela implementação específica
        // de Pituguês, que aplica a semântica de escopo local-first (estilo Python).
        const pilhaPitugues = new PilhaEscoposExecucaoPitugues();
        for (const escopo of this.pilhaEscoposExecucao.pilha) {
            pilhaPitugues.empilhar(escopo);
        }
        this.pilhaEscoposExecucao = pilhaPitugues;
        this.lancarErroPorDivisaoPorZero = true;
        this.requerDeclaracaoPropriedades = false;
    }
    
    override eVerdadeiro(objeto: any): boolean {
        const valorResolvido = this.resolverValor(objeto);
        
        if (valorResolvido === null || valorResolvido === undefined) return false;
        if (typeof valorResolvido === 'boolean') return valorResolvido;
        if (typeof valorResolvido === 'number') return valorResolvido !== 0;
        if (typeof valorResolvido === 'string') return valorResolvido.length > 0;
        if (Array.isArray(valorResolvido)) return valorResolvido.length > 0;
        if (valorResolvido instanceof TuplaN) return valorResolvido.elementos.length > 0;
        
        if (
            valorResolvido.constructor === Object &&
            !('valor' in valorResolvido) &&
            !('tipo' in valorResolvido)
        ) {
            return Object.keys(valorResolvido).length > 0;
        }
        
        if (valorResolvido.hasOwnProperty?.('valor')) {
            return this.eVerdadeiro(valorResolvido.valor);
        }
        
        return true;
    }
    
    protected override pontoInicializacaoBibliotecasGlobais() {
        for (const [nome, valor] of Object.entries(bibliotecaGlobalPitugues)) {
            if (typeof valor === 'function') {
                this.pilhaEscoposExecucao.definirVariavel(
                    nome,
                    new FuncaoPadrao(valor.length, valor)
                );
            }
        }
    }
    
    protected override atribuirVariavel(
        alvoVariavel: Variavel,
        valorResolvido: any,
        indice: any
    ): void {
        let variavelExiste = false;
        
        try {
            // Verifica se a variável existe no escopo
            this.pilhaEscoposExecucao.obterValorVariavel(alvoVariavel.simbolo);
            variavelExiste = true;
        } catch (e) {
            // Variável completamente nova: declaração implícita no escopo atual.
            this.pilhaEscoposExecucao.definirVariavel(
                alvoVariavel.simbolo.lexema,
                valorResolvido
            );
        }
        
        if (variavelExiste) {
            super.atribuirVariavel(alvoVariavel, valorResolvido, indice);
        }
    }
    
    /**
    * Sobrescreve `executarBloco` para marcar escopos de chamadas de função com
    * `tipo: 'funcao'`. Quando `ambiente` é fornecido, a chamada vem de
    * `DeleguaFuncao.chamar`, que repassa o espaço de memória dos parâmetros.
    * Isso permite que `PilhaEscoposExecucaoPitugues` identifique fronteiras de
    * função e aplique a semântica LEGB corretamente.
    */
    override executarBloco(declaracoes: Declaracao[], ambiente?: EspacoMemoria): any {
        if (ambiente !== undefined && ambiente !== null) {
            const escopoFuncao = {
                declaracoes,
                declaracaoAtual: 0,
                espacoMemoria: ambiente,
                finalizado: false,
                tipo: 'funcao' as const,
                emLacoRepeticao: false,
            };
            this.pilhaEscoposExecucao.empilhar(escopoFuncao);
            return encadear(this.executarUltimoEscopo(), (retorno: any) => {
                if (retorno instanceof ErroEmTempoDeExecucao) {
                    return Promise.reject(retorno);
                }
                return retorno;
            });
        }
        return super.executarBloco(declaracoes, ambiente);
    }
    
    override async visitarExpressaoAcessoMetodo(
        expressao: AcessoMetodo
    ): Promise<any> {
        const variavelObjeto = await this.avaliar(expressao.objeto);
        const objeto = this.resolverValor(variavelObjeto, true);
        
        if (objeto === null || objeto === undefined) {
            return Promise.reject(
                new ErroEmTempoDeExecucao(
                    undefined,
                    `Não é possível acessar a propriedade '${expressao.nomeMetodo}' de um valor nulo.`,
                    expressao.linha
                )
            );
        }
        
        if (objeto instanceof DescritorTipoClasse) {
            return await objeto.obterEstatico(expressao.nomeMetodo, this);
        }

        if (objeto instanceof DeleguaModulo) {
            return objeto.componentes[expressao.nomeMetodo] || null;
        }
        
        return comum.visitarExpressaoAcessoMetodo(this, expressao, variavelObjeto);
    }
    
    override async visitarExpressaoAcessoMetodoOuPropriedade(
        expressao: AcessoMetodoOuPropriedade
    ): Promise<any> {
        const variavelObjeto = await this.avaliar(expressao.objeto);
        const objeto = this.resolverValor(variavelObjeto, true);
        
        if (objeto === null || objeto === undefined) {
            return Promise.reject(
                new ErroEmTempoDeExecucao(
                    undefined,
                    `Não é possível acessar a propriedade '${expressao.simbolo.lexema}' de um valor nulo.`,
                    expressao.linha
                )
            );
        }
        
        if (objeto instanceof DescritorTipoClasse) {
            return await objeto.obterEstatico(expressao.simbolo.lexema, this);
        }

        if (objeto instanceof DeleguaModulo) {
            return objeto.componentes[expressao.simbolo.lexema] || null;
        }
        
        return comum.visitarExpressaoAcessoMetodoOuPropriedade(this, expressao, variavelObjeto);
    }
    
    override async visitarExpressaoAcessoPropriedade(
        expressao: AcessoPropriedade
    ): Promise<any> {
        const variavelObjeto = await this.avaliar(expressao.objeto);
        const objeto = this.resolverValor(variavelObjeto, true);
        
        if (objeto === null || objeto === undefined) {
            return Promise.reject(
                new ErroEmTempoDeExecucao(
                    undefined,
                    `Não é possível acessar a propriedade '${expressao.nomePropriedade}' de um valor nulo.`,
                    expressao.linha
                )
            );
        }
        
        if (objeto instanceof DescritorTipoClasse) {
            return await objeto.obterEstatico(expressao.nomePropriedade, this);
        }
        
        return super.visitarExpressaoAcessoPropriedade(expressao);
    }
    
    override async visitarExpressaoAcessoIntervaloVariavel(
        expressao: AcessoIntervaloVariavel
    ): Promise<any> {
        return comum.visitarExpressaoAcessoIntervaloVariavel(this, expressao);
    }
    
    async visitarExpressaoTuplaN(expressao: TuplaN): Promise<any> {
        return comum.visitarExpressaoTuplaN(this, expressao);
    }
    
    override async visitarExpressaoAtribuicaoPorIndice(
        expressao: AtribuicaoPorIndice
    ): Promise<any> {
        const objeto = await this.avaliar(expressao.objeto);
        const objetoResolvido = this.resolverValor(objeto);
        
        if (objetoResolvido instanceof TuplaN || objetoResolvido.tipo === 'tupla') {
            throw new ErroEmTempoDeExecucao(
                (expressao.objeto as any).simbolo,
                'Não é possível modificar uma tupla. As tuplas são estruturas de dados imutáveis.',
                expressao.linha
            );
        }
        
        return super.visitarExpressaoAtribuicaoPorIndice(expressao);
    }
    
    override async visitarExpressaoAcessoIndiceVariavel(
        expressao: AcessoIndiceVariavel
    ): Promise<any> {
        const objeto = await this.avaliar(expressao.entidadeChamada);
        const indice = await this.avaliar(expressao.indice);
        let valorIndice = this.resolverValor(indice);
        const objetoResolvido = this.resolverValor(objeto);
        
        if (objetoResolvido instanceof TuplaN) {
            if (!Number.isInteger(valorIndice)) {
                throw new ErroEmTempoDeExecucao(
                    expressao.simboloFechamento,
                    'Índice deve ser inteiro.',
                    expressao.linha
                );
            }
            
            if (valorIndice < 0 && objetoResolvido.elementos.length !== 0) {
                valorIndice += objetoResolvido.elementos.length;
            }
            
            if (valorIndice < 0 || valorIndice >= objetoResolvido.elementos.length) {
                throw new ErroEmTempoDeExecucao(
                    expressao.simboloFechamento,
                    'Índice fora do intervalo.',
                    expressao.linha
                );
            }
            
            const elemento = objetoResolvido.elementos[valorIndice];
            if (elemento instanceof Literal) return elemento.valor;
            return this.avaliar(elemento);
        }
        
        return super.visitarExpressaoAcessoIndiceVariavel(expressao);
    }
    
    override async visitarExpressaoTipoDe(expressao: TipoDe): Promise<any> {
        const resultado = await super.visitarExpressaoTipoDe(expressao);
        
        if (typeof resultado === 'string') return resultado.replace('tipo de', 'tipo');
        
        return resultado;
    }
    
    /**
    * Normaliza o valor resolvido para um array iterável.
    * Converte dicionários em listas de Duplas e strings em listas de caracteres.
    */
    private prepararListaParaIteracao(valor: any, declaracao: ParaCada): any[] {
        let valorFinal = this.resolverValor(valor);
        
        const ehDicionario = declaracao.vetorOuDicionario.tipo === 'dicionário';
        const ehObjetoPuro =
        valorFinal && typeof valorFinal === 'object' && !Array.isArray(valorFinal);
        
        if (ehDicionario || ehObjetoPuro) {
            return Object.entries(valorFinal).map(
                ([chave, valor]) =>
                    new Dupla(
                    new Literal(declaracao.hashArquivo, declaracao.linha, chave, 'texto'),
                    new Literal(
                        declaracao.hashArquivo,
                        declaracao.linha,
                        valor as any,
                        inferirTipoVariavel(valor) as any
                    )
                )
            );
        }
        
        if (typeof valorFinal === 'string') return valorFinal.split('');
        
        if (!Array.isArray(valorFinal)) {
            throw new Error("O objeto provido para 'para cada' não é iterável.");
        }
        
        return valorFinal;
    }
    
    /**
    * Resolve a lógica de atribuição das variáveis no escopo.
    * Suporta variáveis simples ou pares (Dupla).
    */
    private definirVariaveisIteracao(
        variavel: Variavel | Dupla,
        elemento: any
    ): void {
        if (variavel instanceof Variavel) {
            this.pilhaEscoposExecucao.definirVariavel(
                variavel.simbolo.lexema,
                this.resolverValor(elemento)
            );
            
            return;
        }
        
        if (variavel instanceof Dupla) {
            const var1 = variavel.primeiro as Variavel;
            const var2 = variavel.segundo as Variavel;
            
            let v1: any, v2: any;
            
            if (elemento instanceof Dupla) {
                v1 = this.resolverValor(elemento.primeiro);
                v2 = this.resolverValor(elemento.segundo);
            } else {
                v1 = elemento[0];
                v2 = elemento[1];
            }
            
            this.pilhaEscoposExecucao.definirVariavel(var1.simbolo.lexema, v1);
            
            this.pilhaEscoposExecucao.definirVariavel(var2.simbolo.lexema, v2);
        }
    }
    
    async visitarDeclaracaoParaCada(declaracao: ParaCada): Promise<any> {
        let retornoExecucao: any;
        declaracao.posicaoAtual = 0;
        
        const valorResolvido = await this.avaliar(declaracao.vetorOuDicionario);
        let listaParaIterar: any[];
        try {
            listaParaIterar = this.prepararListaParaIteracao(valorResolvido, declaracao);
        } catch (erro: any) {
            this.erros.push({
                erroInterno: erro,
                linha: declaracao.linha,
                hashArquivo: declaracao.hashArquivo,
            });
            return Promise.reject(erro);
        }
        
        while (
            !(retornoExecucao && retornoExecucao.valorRetornado instanceof Quebra) &&
            declaracao.posicaoAtual < listaParaIterar.length
        ) {
            try {
                const elementoAtual = listaParaIterar[declaracao.posicaoAtual];
                
                this.definirVariaveisIteracao(declaracao.variavelIteracao, elementoAtual);
                
                retornoExecucao = await this.executar(declaracao.corpo);
                
                if (retornoExecucao && retornoExecucao.valorRetornado instanceof SustarQuebra)
                    return null;
                if (retornoExecucao && retornoExecucao.valorRetornado instanceof ContinuarQuebra)
                    retornoExecucao = null;
                
                declaracao.posicaoAtual++;
            } catch (erro: any) {
                this.erros.push({
                    erroInterno: erro,
                    linha: declaracao.linha,
                    hashArquivo: declaracao.hashArquivo,
                });
                return Promise.reject(erro);
            }
        }
        
        return retornoExecucao;
    }
    
    override async visitarExpressaoRetornar(
        declaracao: Retorna
    ): Promise<RetornoQuebra> {
        let valor = null;
        if (declaracao.valor !== null && declaracao.valor !== undefined) {
            valor = await this.avaliar(declaracao.valor);
        }
        
        const retornoQuebra = new RetornoQuebra(valor, declaracao.tipo);
        
        if (retornoQuebra.valor) {
            // Verifica tanto o valor original (que pode ser uma `ReferenciaMontao`)
            // quanto o valor resolvido (que pode ser uma `DeleguaFuncao`).
            const valorResolvido = this.resolverValor(retornoQuebra.valor);
            const construtores = [retornoQuebra.valor, valorResolvido].map(
                (valorAtual) => valorAtual?.constructor?.name?.replaceAll('_', '') ?? ''
            );
            if (construtores.some((construtor) => ['DeleguaFuncao', 'ReferenciaMontao'].includes(construtor)))
                retornoQuebra.preservarEscopo = true;
        }
        
        return retornoQuebra;
    }
    
    override async visitarDeclaracaoClasse(
        declaracao: Classe
    ): Promise<DescritorTipoClasse> {
        const descritor = await super.visitarDeclaracaoClasse(declaracao);
        descritor.sombrearPropriedadesDeClasse = true;
        
        for (const propriedade of declaracao.propriedades) {
            if (propriedade.estatico) {
                const propriedadeNome = propriedade.nome.lexema;
                const propriedadeValor = await this.avaliar(
                    propriedade.valorInicial
                );
                
                descritor.membrosEstaticos[propriedadeNome] = propriedadeValor;
            }
        }
        
        return descritor;
    }
    
    override async visitarExpressaoDefinirValor(
        expressao: DefinirValor
    ): Promise<any> {
        const variavelObjeto = await this.avaliar(expressao.objeto);
        const objeto = this.resolverValor(variavelObjeto, true);
        
        if (objeto instanceof DescritorTipoClasse) {
            const valor = await this.avaliar(expressao.valor);
            await objeto.definirEstatico(expressao.nome.lexema, valor, this);
            
            return valor;
        }
        
        return super.visitarExpressaoDefinirValor(expressao);
    }
    
    async visitarExpressaoMorsa(expressao: Morsa): Promise<any> {
        let valor = await this.avaliar(expressao.valor);
        
        if (valor && valor.hasOwnProperty('valorRetornado')) {
            valor = valor.valorRetornado;
        }
        
        const valorResolvido = this.resolverValor(valor);
        const simbolo = expressao.variavel.simbolo;
        
        try {
            this.pilhaEscoposExecucao.obterValorVariavel(simbolo);
            this.pilhaEscoposExecucao.atribuirVariavel(simbolo, valorResolvido);
        } catch {
            this.pilhaEscoposExecucao.definirVariavel(
                simbolo.lexema,
                valorResolvido
            );
        }
        
        return valorResolvido;
    }
    
    async visitarExpressaoBote(expressao: Bote): Promise<any> {
        if (!(expressao.direita instanceof Chamada)) {
            return Promise.reject(
                new ErroEmTempoDeExecucao(
                    {
                        linha: expressao.linha,
                        hashArquivo: expressao.hashArquivo,
                        lexema: '~>'
                    } as any,
                    'O lado direito do operador bote (~>) deve ser uma chamada de função.',
                    expressao.linha
                )
            );
        }
        
        const chamadaOriginal = expressao.direita as Chamada;
        const novaChamada = new Chamada(
            chamadaOriginal.hashArquivo,
            chamadaOriginal.entidadeChamada,
            [expressao.esquerda, ...chamadaOriginal.argumentos]
        );
        
        return await this.avaliar(novaChamada);
    }
    override async visitarDeclaracaoImportar(declaracao: Importar): Promise<DeleguaModulo> {
        const resultadoCaminho = await this.avaliar(declaracao.caminho);
        const caminho: string = this.resolverValor(resultadoCaminho);
        
        if (caminho === 'testes') {
            this.registroTestes = new RegistroTestes();
            const modulo = construirModuloDeTestes(this, this.registroTestes);
            
            if (declaracao.simboloTudo !== null) {
                if ((declaracao.simboloTudo as any).lexema === '*') {
                    for (const [nome, componente] of Object.entries(modulo.componentes)) {
                        this.pilhaEscoposExecucao.definirVariavel(nome, componente);
                    }
                } else {
                    this.pilhaEscoposExecucao.definirVariavel(
                        (declaracao.simboloTudo as any).lexema,
                        modulo
                    );
                }
            } else {
                for (const elemento of declaracao.elementosImportacao) {
                    const componente = modulo.componentes[(elemento as any).lexema];
                    if (componente !== undefined) {
                        this.pilhaEscoposExecucao.definirVariavel(
                            (elemento as any).lexema,
                            componente
                        );
                    }
                }

                for (const { elemento, alias } of declaracao.elementosImportacaoComo) {
                    const componente = modulo.componentes[elemento.lexema];
                    if (componente !== undefined) {
                        this.pilhaEscoposExecucao.definirVariavel(alias.lexema, componente);
                    }
                }
            }
            
            return modulo;
        }
        
        return Promise.reject(
            'Importação de arquivos não suportada neste interpretador. Use delegua-node para importações de arquivos.'
        );
    }
}
