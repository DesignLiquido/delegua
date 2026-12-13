import { inferirTipoVariavel } from '../inferenciador';
import { DescritorTipoClasse } from './estruturas';
import { nomeClasseDoValor, valorCompativelComTipoClasse } from './compatibilidade-classes';
import {
    ehTipoEscalarNaoAnulavel,
    removerAnulabilidade,
    textoUnicoParaCaractere,
    tiposCompativeis,
    tiposVerificaveisEmExecucao,
} from './conversao-tipos';

/**
 * Verifica se um valor (já resolvido) é compatível com um tipo explícito escalar
 * ou de classe (issues #1505, #1537, #1546, #1554). Retorna a mensagem de erro se houver
 * incompatibilidade, ou `undefined` se o valor for aceito.
 * @param {string} nomeAlvo O nome da variável ou constante.
 * @param {string} tipo O tipo anotado.
 * @param {unknown} valor O valor, já resolvido.
 * @param {'Variável' | 'Constante'} descricao Descrição usada na mensagem de erro.
 * @param {(nome: string) => DescritorTipoClasse | undefined} buscarClasse Encontra uma classe pelo nome.
 * @param {boolean} apenasTiposVerificaveisEmExecucao Se verdadeiro, ignora tipos que não são classes nem estão em `tiposVerificaveisEmExecucao`.
 * @returns {string | undefined} A mensagem de erro, ou `undefined` se compatível.
 */
export function descreverIncompatibilidadeTipoExplicito(
    nomeAlvo: string,
    tipo: string,
    valor: unknown,
    descricao: 'Variável' | 'Constante',
    buscarClasse: (nome: string) => DescritorTipoClasse | undefined,
    apenasTiposVerificaveisEmExecucao: boolean = false
): string | undefined {
    if (tipo === 'qualquer') {
        return undefined;
    }

    if (valor === null || valor === undefined) {
        if (ehTipoEscalarNaoAnulavel(tipo)) {
            return `${descricao} '${nomeAlvo}' é do tipo '${tipo}' e não pode receber um valor do tipo 'nulo'.`;
        }
        return undefined;
    }

    const tipoBase = removerAnulabilidade(tipo);

    const compativelComClasse = valorCompativelComTipoClasse(tipoBase, valor, buscarClasse);
    if (compativelComClasse === true) {
        return undefined;
    }

    if (compativelComClasse === false) {
        const tipoDoValor =
            nomeClasseDoValor(valor) ?? (inferirTipoVariavel(valor) as string);
        return `${descricao} '${nomeAlvo}' é do tipo '${tipo}' e não pode receber um valor do tipo '${tipoDoValor}'.`;
    }

    if (apenasTiposVerificaveisEmExecucao && !tiposVerificaveisEmExecucao.includes(tipoBase)) {
        return undefined;
    }

    // Um texto de uma letra é aceito por uma variável `caractere` (issue #1537).
    const valorVerificado = textoUnicoParaCaractere(tipoBase, valor);
    const tipoDoValor =
        nomeClasseDoValor(valorVerificado) ?? (inferirTipoVariavel(valorVerificado) as string);
    if (!tiposCompativeis(tipoBase, tipoDoValor)) {
        return `${descricao} '${nomeAlvo}' é do tipo '${tipo}' e não pode receber um valor do tipo '${tipoDoValor}'.`;
    }

    return undefined;
}
