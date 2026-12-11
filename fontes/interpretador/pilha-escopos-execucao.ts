import { DescritorTipoClasse, DeleguaFuncao, ReferenciaMontao } from './estruturas';
import { nomeClasseDoValor, valorCompativelComTipoClasse } from './compatibilidade-classes';
import { ErroEmTempoDeExecucao } from '../excecoes';
import { SimboloInterface, VariavelInterface } from '../interfaces';
import { EscopoExecucaoInterface } from '../interfaces/escopo-execucao';
import { PilhaEscoposExecucaoInterface } from '../interfaces/pilha-escopos-execucao-interface';
import { Simbolo } from '../lexador';
import { TipoInferencia, inferirTipoVariavel } from '../inferenciador';

import tipoDeDadosDelegua from '../tipos-de-dados/delegua';
import {
    converterValorParaTipo,
    descreverTipoValor,
    ehTipoComposto,
    tiposCompativeis,
    textoUnicoParaCaractere,
    valorCompativelComTipo,
    verificarElementoTipoComposto,
    descreverIncompatibilidadeTipoComposto,
} from './conversao-tipos';


export class PilhaEscoposExecucao implements PilhaEscoposExecucaoInterface {
    pilha: EscopoExecucaoInterface[];

    constructor() {
        this.pilha = [];
    }

    empilhar(item: EscopoExecucaoInterface): void {
        this.pilha.push(item);
    }

    eVazio(): boolean {
        return this.pilha.length === 0;
    }

    elementos(): number {
        return this.pilha.length;
    }

    naPosicao(posicao: number): EscopoExecucaoInterface {
        return this.pilha[posicao];
    }

    topoDaPilha(): EscopoExecucaoInterface {
        if (this.eVazio()) throw new Error('Pilha vazia.');
        return this.pilha[this.pilha.length - 1];
    }

    removerUltimo(): EscopoExecucaoInterface {
        if (this.eVazio()) throw new Error('Pilha vazia.');
        return this.pilha.pop();
    }

    private tiposCompativeis(tipoVariavel: string, tipoValor: string): boolean {
        return tiposCompativeis(tipoVariavel, tipoValor);
    }

    private converterValor(tipo: string, valor: any) {
        return converterValorParaTipo(tipo, valor);
    }

    definirConstante(nomeConstante: string, valor: any, tipo?: string): void {
        const constante = this.pilha[this.pilha.length - 1].espacoMemoria.valores[nomeConstante];

        let tipoConstante;
        if (constante && constante.hasOwnProperty('tipo')) {
            tipoConstante = constante.tipo;
        } else if (tipo) {
            tipoConstante = tipo;
        } else {
            tipoConstante = inferirTipoVariavel(valor);
        }

        let elementoAlvo: VariavelInterface = {
            valor: this.converterValor(tipo, valor),
            tipo: tipoConstante,
            subtipo: undefined,
            imutavel: true,
        };

        if ([tipoDeDadosDelegua.VETOR, tipoDeDadosDelegua.TUPLA].includes(tipoConstante)) {
            let subtipo = '';
            if (valor instanceof Array) {
                const numeros = valor.some((v) => typeof v === 'number');
                const textos = valor.some((v) => typeof v === 'string');
                const logicos = valor.some((v) => typeof v === 'boolean');
                const tiposDistintos = [numeros, textos, logicos].filter(Boolean).length;
                if (tiposDistintos > 1) subtipo = tipoDeDadosDelegua.QUALQUER;
                else if (numeros) subtipo = tipoDeDadosDelegua.NUMERO;
                else if (logicos) subtipo = tipoDeDadosDelegua.LOGICO;
                else if (textos) subtipo = tipoDeDadosDelegua.TEXTO;
                else subtipo = tipoDeDadosDelegua.QUALQUER;
            }
            (elementoAlvo.subtipo as any) = subtipo;
        }

        this.pilha[this.pilha.length - 1].espacoMemoria.valores[nomeConstante] = elementoAlvo;
    }

    definirVariavel(nomeVariavel: string, valor: any, tipo?: string, tipoExplicito?: boolean) {
        // Uma redeclaração no mesmo escopo substitui a anterior, inclusive o tipo (issue #1505).
        let tipoVariavel: string;
        let subtipo: string = undefined;
        if (valor && valor.constructor === DeleguaFuncao) {
            tipoVariavel = 'função';
            if (tipo !== undefined) {
                tipoVariavel = `função<${tipo}>`;
                subtipo = tipo;
            }
        } else if (tipo) {
            tipoVariavel = tipo;
        } else {
            tipoVariavel = inferirTipoVariavel(valor);
        }

        let elementoAlvo: VariavelInterface = {
            valor: this.converterValor(tipoVariavel, valor),
            tipo: tipoVariavel,
            subtipo: subtipo,
            imutavel: false,
            tipoExplicito: tipoExplicito || false,
        };

        if ([tipoDeDadosDelegua.VETOR, tipoDeDadosDelegua.TUPLA].includes(tipoVariavel)) {
            let subtipo = '';
            if (valor instanceof Array) {
                const numeros = valor.some((v) => typeof v === 'number');
                const textos = valor.some((v) => typeof v === 'string');
                const logicos = valor.some((v) => typeof v === 'boolean');
                const tiposDistintos = [numeros, textos, logicos].filter(Boolean).length;
                if (tiposDistintos > 1) subtipo = tipoDeDadosDelegua.QUALQUER;
                else if (numeros) subtipo = tipoDeDadosDelegua.NUMERO;
                else if (logicos) subtipo = tipoDeDadosDelegua.LOGICO;
                else if (textos) subtipo = tipoDeDadosDelegua.TEXTO;
                else subtipo = tipoDeDadosDelegua.QUALQUER;
            }
            (elementoAlvo.subtipo as any) = subtipo;
        }

        this.pilha[this.pilha.length - 1].espacoMemoria.valores[nomeVariavel] = elementoAlvo;
    }

    atribuirVariavelEm(distancia: number, simbolo: any, valor: any): void {
        const espacoMemoriaAncestral = this.pilha[this.pilha.length - distancia].espacoMemoria;
        const variavel = espacoMemoriaAncestral.valores[simbolo.lexema];
        if (variavel.imutavel) {
            throw new ErroEmTempoDeExecucao(
                simbolo,
                `Constante '${simbolo.lexema}' não pode receber novos valores.`
            );
        }

        espacoMemoriaAncestral.valores[simbolo.lexema] = this.novoValorVariavel(simbolo, variavel, valor);
    }

    /**
     * Procura uma classe declarada pelo nome, do escopo mais interno ao mais externo.
     * @param {string} nome O nome da classe.
     * @returns {DescritorTipoClasse | undefined} A classe, ou `undefined` se o nome não é de uma classe.
     */
    private buscarClasse(nome: string): DescritorTipoClasse | undefined {
        for (let i = 1; i <= this.pilha.length; i++) {
            const elemento = this.pilha[this.pilha.length - i].espacoMemoria.valores[nome];
            if (elemento === undefined) {
                continue;
            }

            if (elemento instanceof DescritorTipoClasse) {
                return elemento;
            }

            return elemento?.valor instanceof DescritorTipoClasse ? elemento.valor : undefined;
        }

        return undefined;
    }

    /**
     * Verifica um valor atribuído a uma variável com tipo explícito escalar ou de classe.
     */
    private verificarAtribuicaoTipoExplicito(
        simbolo: SimboloInterface,
        tipo: string,
        valor: unknown
    ): void {
        const compativelComClasse = valorCompativelComTipoClasse(tipo, valor, (nome) =>
            this.buscarClasse(nome)
        );
        if (compativelComClasse === true) {
            return;
        }

        // Um texto de uma letra é aceito por uma variável `caractere` (issue #1537).
        const valorVerificado = textoUnicoParaCaractere(tipo, valor);
        const tipoDoValor =
            nomeClasseDoValor(valorVerificado) ?? (inferirTipoVariavel(valorVerificado) as string);
        if (compativelComClasse === false || !this.tiposCompativeis(tipo, tipoDoValor)) {
            throw new ErroEmTempoDeExecucao(
                simbolo,
                `Variável '${simbolo.lexema}' é do tipo '${tipo}' e não pode receber um valor do tipo '${tipoDoValor}'.`
            );
        }
    }

    /**
     * Monta o novo registro de uma variável que recebe um valor por inteiro (sem índice).
     * Com tipo explícito, o valor é verificado e convertido para o tipo, e `nulo` é
     * sempre aceito. Sem tipo explícito, a variável passa a ter o tipo do novo valor,
     * sem conversão (issue #1505).
     */
    private novoValorVariavel(
        simbolo: SimboloInterface,
        variavel: VariavelInterface,
        valor: unknown
    ): VariavelInterface {
        if (!variavel.tipoExplicito || variavel.tipo === 'qualquer') {
            return {
                valor,
                tipo: inferirTipoVariavel(valor) as string,
                imutavel: false,
                tipoExplicito: variavel.tipoExplicito,
            };
        }

        if (valor === null || valor === undefined) {
            return { valor: null, tipo: variavel.tipo, imutavel: false, tipoExplicito: true };
        }

        if (ehTipoComposto(variavel.tipo)) {
            // Vetores e dicionários: verifica também elementos, chaves e
            // valores, em qualquer profundidade (issue #1507).
            this.verificarAtribuicaoTipoComposto(simbolo, variavel.tipo, valor, undefined);
        } else {
            this.verificarAtribuicaoTipoExplicito(simbolo, variavel.tipo, valor);
        }

        return {
            valor: this.converterValor(variavel.tipo, valor),
            tipo: variavel.tipo,
            imutavel: false,
            tipoExplicito: true,
        };
    }

    /**
     * Verifica uma atribuição a variável de tipo composto. Sem índice, o valor
     * substitui a variável e é verificado por inteiro. Com índice, o valor é um
     * elemento (de vetor) ou o valor de uma chave (de dicionário).
     */
    private verificarAtribuicaoTipoComposto(
        simbolo: SimboloInterface,
        tipo: string,
        valor: unknown,
        indice: unknown
    ): void {
        let mensagemErro: string | undefined;
        if (indice === undefined || indice === null) {
            if (!valorCompativelComTipo(tipo, valor)) {
                // Aponta o elemento, a chave ou o valor incompatível (issue #1532).
                mensagemErro =
                    descreverIncompatibilidadeTipoComposto(simbolo.lexema, tipo, valor) ??
                    `Variável '${simbolo.lexema}' é do tipo '${tipo}' e não pode receber um valor do tipo '${descreverTipoValor(valor)}'.`;
            }
        } else {
            mensagemErro = verificarElementoTipoComposto(simbolo.lexema, tipo, indice, valor);
        }

        if (mensagemErro !== undefined) {
            throw new ErroEmTempoDeExecucao(simbolo, mensagemErro);
        }
    }

    atribuirVariavel(simbolo: SimboloInterface, valor: any, indice?: number) {
        for (let i = 1; i <= this.pilha.length; i++) {
            const espacoMemoria = this.pilha[this.pilha.length - i].espacoMemoria;
            if (espacoMemoria.valores[simbolo.lexema] !== undefined) {
                const variavel = espacoMemoria.valores[simbolo.lexema];
                if (variavel.imutavel) {
                    throw new ErroEmTempoDeExecucao(
                        simbolo,
                        `Constante '${simbolo.lexema}' não pode receber novos valores.`
                    );
                }

                if (indice === undefined || indice === null) {
                    espacoMemoria.valores[simbolo.lexema] = this.novoValorVariavel(simbolo, variavel, valor);
                    return;
                }

                // Atribuição por índice (`v[0] = x`): em tipos compostos, verifica
                // apenas o elemento atribuído (issue #1507).
                if (variavel.tipoExplicito && ehTipoComposto(variavel.tipo)) {
                    this.verificarAtribuicaoTipoComposto(simbolo, variavel.tipo, valor, indice);
                }

                const variavelValor = variavel.valor;
                if (variavelValor instanceof Array || variavelValor instanceof Object) {
                    variavelValor[indice] = valor;
                } else {
                    throw new ErroEmTempoDeExecucao(simbolo, 'Variável não é um vetor ou dicionário.');
                }

                return;
            }
        }

        throw new ErroEmTempoDeExecucao(simbolo, "Variável não definida '" + simbolo.lexema + "'.");
    }

    obterEscopoPorTipo(tipo: string): EscopoExecucaoInterface | undefined {
        for (let i = 1; i <= this.pilha.length; i++) {
            const escopoAtual = this.pilha[this.pilha.length - i];
            if (escopoAtual.tipo === tipo) {
                return escopoAtual;
            }
        }

        return undefined;
    }

    obterVariavelEm(distancia: number, nome: string): VariavelInterface {
        const ambienteAncestral = this.pilha[this.pilha.length - distancia].espacoMemoria;
        return ambienteAncestral.valores[nome];
    }

    obterValorVariavel(simbolo: SimboloInterface): VariavelInterface {
        for (let i = 1; i <= this.pilha.length; i++) {
            const ambiente = this.pilha[this.pilha.length - i].espacoMemoria;
            if (ambiente.valores[simbolo.lexema] !== undefined) {
                return ambiente.valores[simbolo.lexema];
            }
        }

        throw new ErroEmTempoDeExecucao(
            simbolo,
            "Variável não definida: '" + simbolo.lexema + "'."
        );
    }

    obterVariavelPorNome(nome: string): VariavelInterface {
        for (let i = 1; i <= this.pilha.length; i++) {
            const ambiente = this.pilha[this.pilha.length - i].espacoMemoria;
            if (ambiente.valores[nome] !== undefined) {
                return ambiente.valores[nome];
            }
        }

        throw new ErroEmTempoDeExecucao(
            new Simbolo('especial', nome, nome, -1, -1),
            "Variável não definida: '" + nome + "'."
        );
    }

    /**
     * Método usado pelo depurador para obter todas as variáveis definidas.
     */
    obterTodasVariaveis(todasVariaveis: VariavelInterface[] = []): any[] {
        for (let i = 1; i <= this.pilha.length - 1; i++) {
            const valoresEspacoMemoria = this.pilha[this.pilha.length - i].espacoMemoria.valores;

            const vetorObjeto: VariavelInterface[] = Object.entries(valoresEspacoMemoria).map(
                (chaveEValor, indice) => ({
                    nome: chaveEValor[0],
                    valor: chaveEValor[1].valor,
                    tipo: chaveEValor[1].tipo,
                    imutavel: chaveEValor[1].imutavel,
                })
            );
            todasVariaveis = todasVariaveis.concat(vetorObjeto);
        }

        return todasVariaveis;
    }

    /**
     * Obtém todas as funções declaradas ou por código-fonte, ou pelo desenvolvedor
     * em console, do último escopo.
     */
    obterTodasDeleguaFuncao(): { [nome: string]: DeleguaFuncao } {
        const retorno = {};
        const espacoMemoria = this.pilha[this.pilha.length - 1].espacoMemoria;
        for (const [nome, corpo] of Object.entries(espacoMemoria.valores)) {
            const corpoValor = corpo.hasOwnProperty('valor') ? corpo.valor : corpo;
            if (corpoValor instanceof DeleguaFuncao) {
                retorno[nome] = corpoValor;
            }
        }

        return retorno;
    }

    /**
     * Obtém todas as declarações de classe do último escopo.
     * @returns
     */
    obterTodasDeclaracoesClasse(): any {
        const retorno = {};
        const ambiente = this.pilha[this.pilha.length - 1].espacoMemoria;
        for (const [nome, corpo] of Object.entries(ambiente.valores)) {
            const corpoValor = corpo.hasOwnProperty('valor') ? corpo.valor : corpo;
            if (corpoValor instanceof DescritorTipoClasse) {
                retorno[nome] = corpoValor;
            }
        }

        return retorno;
    }

    registrarReferenciaFuncao(idFuncao: string, funcao: DeleguaFuncao): void {
        const espacoMemoriaAtual = this.pilha[this.pilha.length - 1].espacoMemoria;
        espacoMemoriaAtual.referenciasFuncoes[idFuncao] = funcao;
    }

    obterReferenciaFuncao(idFuncao: string): DeleguaFuncao {
        for (let i = 1; i <= this.pilha.length; i++) {
            const espacoMemoria = this.pilha[this.pilha.length - i].espacoMemoria;
            if (espacoMemoria.referenciasFuncoes[idFuncao] !== undefined) {
                return espacoMemoria.referenciasFuncoes[idFuncao];
            }
        }

        throw new ErroEmTempoDeExecucao(
            new Simbolo('especial', idFuncao, idFuncao, -1, -1),
            "Referência para função não encontrada: '" + idFuncao + "'."
        );
    }

    registrarReferenciaMontao(endereco: string) {
        const espacoMemoria = this.pilha[this.pilha.length - 1].espacoMemoria;
        espacoMemoria.enderecosMontao.add(endereco);
    }

    migrarReferenciaMontaoParaEscopoDeVariavel(nomeVariavel: string, enderecoMontao: string) {
        // TODO: Normalmente uma referência a ser migrada está sempre no último escopo.
        // Conferir se é sempre este o caso.
        const ultimoEspacoMemoria = this.pilha[this.pilha.length - 1].espacoMemoria;
        ultimoEspacoMemoria.enderecosMontao.delete(enderecoMontao);

        for (let i = 1; i <= this.pilha.length; i++) {
            const espacoMemoria = this.pilha[this.pilha.length - i].espacoMemoria;
            if (espacoMemoria.valores[nomeVariavel] !== undefined) {
                espacoMemoria.enderecosMontao.add(enderecoMontao);
                break;
            }
        }

        // TODO: Devemos emitir erro em algum momento?
    }
}
