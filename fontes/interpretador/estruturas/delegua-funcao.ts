import { Chamavel } from './chamavel';
import { EspacoMemoria } from '../espaco-memoria';
import { DescritorTipoClasse } from './descritor-tipo-classe';

import { InterpretadorInterface, ParametroInterface } from '../../interfaces';
import { RetornoQuebra } from '../../quebras';
import { ObjetoDeleguaClasse } from './objeto-delegua-classe';
import { ComentarioComoConstruto, FuncaoConstruto } from '../../construtos';
import { ArgumentoInterface } from '../argumento-interface';
import { PilhaEscoposExecucaoInterface } from '../../interfaces/pilha-escopos-execucao-interface';
import { EscopoExecucaoInterface } from '../../interfaces/escopo-execucao';
import { inferirTipoVariavel } from '../../inferenciador';
import { ReferenciaMontao } from './referencia-montao';
import { ErroEmTempoDeExecucao } from '../../excecoes';
import { SimboloInterface } from '../../interfaces';
import {
    converterValorParaTipo,
    descreverTipoValor,
    descreverIncompatibilidadeTipoComposto,
    ehTipoComposto,
    tiposCompativeis,
    valorCompativelComTipo,
    tiposVerificaveisEmExecucao,
    textoUnicoParaCaractere,
} from '../conversao-tipos';

/**
 * Qualquer função declarada em código é uma DeleguaFuncao.
 */
export class DeleguaFuncao extends Chamavel {
    nome: string | null;
    declaracao: FuncaoConstruto;
    eInicializador: boolean;
    instancia: any;
    documentacao?: ComentarioComoConstruto;
    /** Classe que declarou este método; usado para calcular a posição no OReM em chamadas a `super()`. */
    classeDefinidora: DescritorTipoClasse | null = null;

    /**
     * Retrato (cópia rasa) da pilha de escopos de execução no momento em que esta função
     * foi definida (expressão de função avaliada, ou declaração de função/método processada).
     * É isto que permite fecho léxico (_closures_): quando a função for chamada, ainda que
     * muito depois de o escopo onde foi definida já ter sido desempilhado, `chamar` restaura
     * temporariamente este retrato para que variáveis de fora, capturadas em sua definição,
     * continuem visíveis e compartilhadas entre todas as chamadas.
     * `undefined` quando a função ainda não teve seu escopo de definição capturado (ex.:
     * construída fora de uma execução, como em testes) — nesse caso `chamar` mantém o
     * comportamento anterior de executar sobre a pilha corrente.
     * @see capturarEscopo
     * @see chamar
     */
    escoposCapturados?: EscopoExecucaoInterface[];

    constructor(
        nome: string | null,
        declaracao: FuncaoConstruto,
        instancia: any = undefined,
        eInicializador = false
    ) {
        super();
        this.nome = nome;
        this.declaracao = declaracao;
        this.instancia = instancia;
        this.eInicializador = eInicializador;
    }

    /**
     * Fotografa a pilha de escopos de execução corrente como o ambiente léxico desta função.
     * Deve ser chamado uma única vez, no ponto em que a função é definida (expressão de função
     * avaliada, declaração de função ou método processada) — nunca em `funcaoPorMetodoDeClasse`
     * ou `funcaoPorExtensao`, que apenas revinculam `isto` e devem preservar o ambiente original.
     * @param pilhaEscoposExecucao A pilha de escopos no momento da definição.
     * @returns A própria instância, para uso encadeado: `new DeleguaFuncao(...).capturarEscopo(...)`.
     */
    capturarEscopo(pilhaEscoposExecucao: PilhaEscoposExecucaoInterface): this {
        this.escoposCapturados = [...pilhaEscoposExecucao.pilha];
        return this;
    }

    aridade(): number {
        return this.declaracao?.parametros?.filter((p) => p.abrangencia !== 'multiplo').length || 0;
    }

    /**
     * Método utilizado por Delégua para representar esta função quando impressa.
     * @returns {string} A representação da função como texto.
     */
    paraTexto(): string {
        if (!this.nome) return '<função />';
        let resultado = `<função nome=${this.nome}`;
        let parametros = '';
        let retorno = '';

        for (let parametro of this.declaracao.parametros) {
            parametros += `${parametro.nome.lexema}: ${parametro.tipoDado || 'qualquer'}, `;
        }

        if (this.declaracao.parametros.length > 0) {
            parametros = `argumentos=<${parametros.slice(0, -2)}>`;
        }

        // Como nos argumentos, o retorno é descrito pelo seu tipo anotado (issue #1513).
        if (this.declaracao.tipoExplicito && this.declaracao.tipo) {
            retorno = `retorna=<${this.declaracao.tipo}>`;
        }

        if (parametros) {
            resultado += ` ${parametros}`;
        }

        if (retorno) {
            resultado += ` ${retorno}`;
        }

        resultado += ' />';
        return resultado;
    }

    /**
     * Método utilizado pelo VSCode para inspecionar esta função em depuração.
     * @returns {string} A representação da função como texto.
     */
    toString(): string {
        return this.paraTexto();
    }

    private resolverParametrosEspalhados(
        argumentos: Array<ArgumentoInterface>,
        indiceArgumentoAtual: number
    ) {
        const argumentosResolvidos = [];
        for (let i = indiceArgumentoAtual; i < argumentos.length; i++) {
            const argumentoAtual = argumentos[i];
            argumentosResolvidos.push(
                argumentoAtual && argumentoAtual.hasOwnProperty('valor')
                    ? argumentoAtual.valor
                    : argumentoAtual
            );
        }

        return argumentosResolvidos;
    }

    /**
     * Verifica se um valor é compatível com um tipo anotado (de parâmetro ou de
     * retorno) e o converte para esse tipo, com as mesmas regras de variáveis com
     * tipo explícito. Somente tipos primitivos (números, texto e lógico) são verificados,
     * e qualquer valor é aceito (e convertido) para texto.
     * @param visitante O interpretador.
     * @param tipo O tipo anotado.
     * @param valor O valor.
     * @param simbolo O símbolo usado para indicar a posição do erro.
     * @param mensagemErro Função que monta a mensagem de erro a partir do tipo do valor.
     * @param nomeAlvo Nome do destino (ex.: o parâmetro), para apontar o elemento
     * incompatível de um vetor ou dicionário (issue #1532).
     * @returns O valor convertido.
     */
    protected verificarEConverterTipo(
        visitante: InterpretadorInterface,
        tipo: string | undefined,
        valor: any,
        simbolo: SimboloInterface,
        mensagemErro: (tipoValor: string) => string,
        nomeAlvo?: string
    ): any {
        // Tipos compostos (`inteiro[]`, `dicionario<texto, inteiro>`): cada elemento,
        // chave e valor é verificado, sem conversão (issue #1507).
        if (tipo && ehTipoComposto(tipo)) {
            const resolver = (valorOriginal: unknown) => visitante.resolverValor(valorOriginal);
            if (!valorCompativelComTipo(tipo, valor, resolver)) {
                const mensagemEspecifica =
                    nomeAlvo !== undefined
                        ? descreverIncompatibilidadeTipoComposto(nomeAlvo, tipo, valor, resolver)
                        : undefined;
                throw new ErroEmTempoDeExecucao(
                    simbolo,
                    mensagemEspecifica ?? mensagemErro(descreverTipoValor(valor, resolver))
                );
            }
            return valor;
        }

        if (!tipo || !tiposVerificaveisEmExecucao.includes(tipo)) {
            return valor;
        }

        if (valor === null || valor === undefined) {
            return valor;
        }

        // Um texto de uma letra é aceito por um destino `caractere` (issue #1537).
        const valorResolvido = textoUnicoParaCaractere(tipo, visitante.resolverValor(valor));
        if (valorResolvido === null || valorResolvido === undefined) {
            return valorResolvido;
        }

        // Qualquer valor pode ser convertido para texto, como em `var t: texto = 3`.
        // Usa a representação de Delégua (ex.: `verdadeiro`, e não `true`).
        if (tipo === 'texto') {
            return typeof valorResolvido === 'string'
                ? valorResolvido
                : visitante.paraTexto(valorResolvido);
        }

        const tipoValor = inferirTipoVariavel(valorResolvido) as string;
        if (!tiposCompativeis(tipo, tipoValor)) {
            throw new ErroEmTempoDeExecucao(simbolo, mensagemErro(tipoValor));
        }

        return converterValorParaTipo(tipo, valorResolvido);
    }

    /**
     * Verifica e converte o valor retornado para o tipo de retorno anotado.
     * Retornos `longo` também são convertidos quando o tipo foi inferido (issue #1429).
     * @param visitante O interpretador.
     * @param valor O valor retornado.
     * @returns O valor convertido.
     */
    protected verificarEConverterRetorno(visitante: InterpretadorInterface, valor: any): any {
        const tipo = this.declaracao.tipo;
        if (!this.declaracao.tipoExplicito && tipo !== 'longo') {
            return valor;
        }

        return this.verificarEConverterTipo(
            visitante,
            tipo,
            valor,
            {
                linha: this.declaracao.linha,
                hashArquivo: this.declaracao.hashArquivo,
            } as SimboloInterface,
            (tipoValor) =>
                `A função '${this.nome || 'anônima'}' deve retornar um valor do tipo '${tipo}', ` +
                `mas retornou um valor do tipo '${tipoValor}'.`
        );
    }

    /**
     * Tipos de parâmetro que, como em variáveis com tipo explícito, são verificados
     * e convertidos quando o parâmetro recebe novos valores na função.
     * @param {string | undefined} tipo O tipo anotado do parâmetro.
     * @returns {boolean} Se o parâmetro deve ser registrado com tipo explícito.
     */
    protected ehTipoParametroVerificavel(tipo: string | undefined): boolean {
        return tipo !== undefined && (tiposVerificaveisEmExecucao.includes(tipo) || ehTipoComposto(tipo));
    }

    /**
     * Avalia o valor padrão de um parâmetro. Os parâmetros anteriores, já resolvidos
     * em `ambiente`, ficam visíveis durante a avaliação, de modo que `funcao g(a, b = a)`
     * funciona (issue #1530).
     * @param visitante O interpretador.
     * @param parametro O parâmetro cujo valor padrão é avaliado.
     * @param ambiente O espaço de memória com os parâmetros já resolvidos.
     * @returns O valor padrão avaliado.
     */
    protected async avaliarValorPadrao(
        visitante: InterpretadorInterface,
        parametro: ParametroInterface,
        ambiente: EspacoMemoria
    ): Promise<any> {
        const pilha = visitante.pilhaEscoposExecucao;
        pilha.empilhar({
            declaracoes: [],
            declaracaoAtual: 0,
            espacoMemoria: ambiente,
            finalizado: false,
            tipo: 'outro',
            emLacoRepeticao: false,
        });

        try {
            return await visitante.avaliar(parametro.valorPadrao);
        } finally {
            pilha.removerUltimo();
        }
    }

    protected async resolverAmbiente(
        visitante: InterpretadorInterface,
        argumentos: Array<ArgumentoInterface>
    ): Promise<EspacoMemoria> {
        const ambiente = new EspacoMemoria();
        const parametros = this.declaracao.parametros || [];

        for (let i = 0; i < parametros.length; i++) {
            const parametro = parametros[i];
            const nome = parametro['nome'].lexema;

            if (parametro.abrangencia === 'multiplo') {
                const argumentosResolvidos = this.resolverParametrosEspalhados(
                    argumentos,
                    i
                );

                // TODO: Verificar se `imutavel` é `true` aqui mesmo.
                ambiente.valores[nome] = {
                    tipo: 'vetor',
                    valor: argumentosResolvidos,
                    imutavel: true,
                };
            } else {
                let valorFinal: any;
                const argumento = argumentos[i];

                const valorExtraido = (argumento && argumento.hasOwnProperty('valor'))
                    ? argumento.valor
                    : argumento;

                if (
                    i < argumentos.length &&
                    valorExtraido !== undefined &&
                    valorExtraido !== null
                ) {
                    valorFinal = valorExtraido;
                } else if (parametro.valorPadrao) {
                    valorFinal = await this.avaliarValorPadrao(visitante, parametro, ambiente);
                } else {
                    valorFinal = null;
                }

                // Parâmetro com tipo anotado: o argumento é verificado e convertido
                // com as mesmas regras de variáveis com tipo explícito. Por exemplo,
                // `longo` recebe o argumento como `BigInt` (issue #1429), `inteiro`
                // trunca números e um texto passado para `inteiro` é um erro (issue #1513).
                valorFinal = this.verificarEConverterTipo(
                    visitante,
                    parametro.tipoDado,
                    valorFinal,
                    parametro.nome,
                    (tipoValor) =>
                        `O argumento '${nome}' da função '${this.nome || 'anônima'}' é do tipo ` +
                        `'${parametro.tipoDado}' e não pode receber um valor do tipo '${tipoValor}'.`,
                    nome
                );

                if (parametro.fixo) {
                    // Vetores e dicionários vivem no montão; `valorFinal` é apenas
                    // o ponteiro (`ReferenciaMontao`). É preciso congelar o valor
                    // real armazenado no montão, não o ponteiro em si.
                    if (valorFinal instanceof ReferenciaMontao) {
                        congelarProfundamente(visitante.resolverValor(valorFinal));
                    } else {
                        valorFinal = congelarProfundamente(valorFinal);
                    }
                }

                // Variáveis passadas como argumento com tipo composto chegam ainda
                // embrulhadas em VariavelInterface (`{ valor, tipo, imutavel }`);
                // desempacotamos antes de criar o registro do parâmetro para evitar
                // duplo empacotamento, preservando `ReferenciaMontao`.
                const valorArmazenado =
                    valorFinal &&
                    typeof valorFinal === 'object' &&
                    !(valorFinal instanceof ReferenciaMontao) &&
                    valorFinal.hasOwnProperty('valor') &&
                    valorFinal.hasOwnProperty('tipo') &&
                    valorFinal.hasOwnProperty('imutavel')
                        ? valorFinal.valor
                        : valorFinal;

                if (parametro.imutavel || parametro.fixo) {
                    ambiente.valores[nome] = {
                        valor: valorArmazenado,
                        tipo: inferirTipoVariavel(valorArmazenado),
                        imutavel: true,
                    };
                } else if (this.ehTipoParametroVerificavel(parametro.tipoDado)) {
                    // Parâmetro com tipo anotado segue as regras de variáveis com tipo
                    // explícito também quando recebe novos valores na função (issue #1505).
                    ambiente.valores[nome] = {
                        valor: valorArmazenado,
                        tipo: parametro.tipoDado,
                        imutavel: false,
                        tipoExplicito: true,
                    };
                } else {
                    ambiente.valores[nome] = valorFinal;
                }

                // Se o argumento é `DeleguaFuncao`, para habilitar o recurso de _currying_,
                // copiamos seu valor para o escopo atual. Nem sempre podemos contar com a tipagem explícita aqui.
                if (
                    valorFinal &&
                    typeof valorFinal === 'object' &&
                    ['funcao', 'função'].includes(valorFinal.tipo)
                ) {
                    parametro.referencia = true;
                }
            }
        }

        return ambiente;
    }

    async chamar(
        visitante: InterpretadorInterface,
        argumentos: Array<ArgumentoInterface>
    ): Promise<any> {
        const interpretador = visitante as any;
        const pilhaEscoposExecucao =
            interpretador.pilhaEscoposExecucao as PilhaEscoposExecucaoInterface;
        const pilhaDeQuemChamou = pilhaEscoposExecucao.pilha;

        let ambiente: EspacoMemoria;
        let retornoBloco: any;
        const classeAnteriorEmExecucao = interpretador.classeAtualEmExecucao;
        try {
            // Fecho léxico (_closure_): enquanto os parâmetros são resolvidos (valores padrão
            // podem referenciar variáveis do ambiente de definição) e o corpo é executado, a
            // função enxerga a pilha de escopos tal como estava no momento em que foi DEFINIDA,
            // não a pilha dinâmica de quem a está chamando agora. Sem isto, uma função devolvida
            // por outra (ex.: fábrica de contador) perde acesso a tudo que capturou assim que a
            // chamada que a criou retorna e desempilha seu escopo.
            // `escoposCapturados` fica `undefined` para funções construídas fora de uma execução
            // (ex.: alguns testes); nesse caso mantemos o comportamento anterior de executar
            // sobre a pilha corrente.
            // Em modo de depuração, este mecanismo é desligado: o depurador indexa a pilha por
            // posição absoluta e por comprimento (passo a passo, pontos de parada) e depende
            // dela ser um único histórico monotônico da execução real (ver `emModoDepuracao`).
            if (this.escoposCapturados && !interpretador.emModoDepuracao) {
                pilhaEscoposExecucao.pilha = [...this.escoposCapturados];
            }

            ambiente = await this.resolverAmbiente(visitante, argumentos);

            if (this.instancia !== undefined) {
                ambiente.valores['isto'] = {
                    valor: this.instancia,
                    tipo:
                        this.instancia instanceof ObjetoDeleguaClasse
                            ? 'objeto'
                            : tipoDeDados(this.instancia),
                    imutavel: false,
                };

                if (this.classeDefinidora) {
                    ambiente.valores['classeExecutora'] = {
                        valor: this.classeDefinidora,
                        tipo: 'classe',
                        imutavel: true,
                    };
                }
            }

            interpretador.proximoEscopo = 'funcao';

            // Rastrear a classe atual em execução para verificação de acesso.
            if (this.instancia instanceof ObjetoDeleguaClasse) {
                interpretador.classeAtualEmExecucao = this.instancia.classe;
            }

            retornoBloco = await interpretador.executarBloco(this.declaracao.corpo, ambiente);
        } finally {
            interpretador.classeAtualEmExecucao = classeAnteriorEmExecucao;
            // Restaura a pilha de quem chamou ANTES de qualquer lógica abaixo (propagação de
            // parâmetros de referência, valor de retorno): essas etapas devem enxergar o
            // ambiente dinâmico de quem chamou, não o léxico capturado da função chamada.
            pilhaEscoposExecucao.pilha = pilhaDeQuemChamou;
        }

        const referencias: { indice: number; parametro: ParametroInterface }[] =
            this.declaracao.parametros
                .map((p, indice) => {
                    if (p.referencia) {
                        return {
                            indice: indice,
                            parametro: p,
                        };
                    }
                })
                .filter((r) => r) as { indice: number; parametro: ParametroInterface }[];

        const pilha = interpretador.pilhaEscoposExecucao as PilhaEscoposExecucaoInterface;

        for (let referencia of referencias) {
            let argumentoReferencia = ambiente.valores[referencia.parametro.nome.lexema];

            pilha.definirVariavel(referencia.parametro.nome.lexema, argumentoReferencia.valor);
        }

        if (retornoBloco instanceof RetornoQuebra) {
            return this.verificarEConverterRetorno(visitante, retornoBloco.valor);
        }

        if (this.eInicializador) {
            return this.instancia;
        }

        // O resultado do bloco normalmente vem envelopado por `executar()`
        // (`{ valorRetornado: ... }`), inclusive quando o `retorna` está dentro
        // de blocos aninhados (`se`, laços, `tente`). Quem chama desenvelopa.
        if (
            retornoBloco !== null &&
            typeof retornoBloco === 'object' &&
            retornoBloco.valorRetornado instanceof RetornoQuebra
        ) {
            retornoBloco.valorRetornado.valor = this.verificarEConverterRetorno(
                visitante,
                retornoBloco.valorRetornado.valor
            );
            return retornoBloco;
        }

        // Função sem `retorna` devolve nulo, e não o valor da última
        // expressão executada (issue #1513).
        return null;
    }

    funcaoPorMetodoDeClasse(instancia: ObjetoDeleguaClasse): DeleguaFuncao {
        const funcao = new DeleguaFuncao(
            this.nome,
            this.declaracao,
            instancia,
            this.eInicializador
        );
        funcao.documentacao = this.documentacao;
        funcao.classeDefinidora = this.classeDefinidora;
        // Revincula `isto`, mas a posição léxica da função continua sendo onde o método
        // foi originalmente declarado — preserva o ambiente capturado, não recaptura.
        funcao.escoposCapturados = this.escoposCapturados;
        return funcao;
    }

    funcaoPorExtensao(valor: any): DeleguaFuncao {
        const funcao = new DeleguaFuncao(this.nome, this.declaracao, valor, false);
        funcao.documentacao = this.documentacao;
        funcao.escoposCapturados = this.escoposCapturados;
        return funcao;
    }
}

/**
 * Congela recursivamente vetores e objetos (dicionários), usados para
 * implementar parâmetros `fixo`: qualquer tentativa de mutação do valor,
 * mesmo através de um alias, deve resultar em erro em tempo de execução.
 * Não congela instâncias de classe, funções ou outras estruturas de Delégua,
 * pois isso quebraria comportamento esperado (ex.: métodos, `isto`).
 */
function congelarProfundamente<T>(valor: T): T {
    if (valor === null || typeof valor !== 'object') {
        return valor;
    }

    if (!Array.isArray(valor) && valor.constructor !== Object) {
        return valor;
    }

    if (Object.isFrozen(valor)) {
        return valor;
    }

    Object.freeze(valor);

    const valores: any[] = Array.isArray(valor) ? (valor as any) : Object.values(valor as any);
    for (const item of valores) {
        congelarProfundamente(item);
    }

    return valor;
}

/**
 * Mapeia o tipo JS de um valor primitivo para o nome de tipo de Delégua.
 */
function tipoDeDados(valor: any): string {
    if (Array.isArray(valor)) return 'vetor';
    switch (typeof valor) {
        case 'number':
        case 'bigint':
            return 'número';
        case 'string':
            return 'texto';
        case 'boolean':
            return 'lógico';
        default:
            return 'objeto';
    }
}
