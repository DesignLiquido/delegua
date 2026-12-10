import { DescritorTipoClasse, ObjetoDeleguaClasse } from './estruturas';
import tipoDeDadosDelegua from '../tipos-de-dados/delegua';

const tiposPrimitivos: string[] = Object.values(tipoDeDadosDelegua);

/**
 * Devolve os nomes de uma classe e de todas as suas superclasses.
 * @param {DescritorTipoClasse} classe A classe.
 * @returns {Set<string>} Os nomes da hierarquia.
 */
function nomesHierarquiaClasse(classe: DescritorTipoClasse): Set<string> {
    const nomes = new Set<string>();
    const visitadas = new Set<DescritorTipoClasse>();
    const pendentes: DescritorTipoClasse[] = [classe];
    while (pendentes.length > 0) {
        const atual = pendentes.pop();
        if (!atual || visitadas.has(atual)) {
            continue;
        }

        visitadas.add(atual);
        if (atual.simboloOriginal) {
            nomes.add(atual.simboloOriginal.lexema);
        }

        pendentes.push(...(atual.superClasses || []));
    }

    return nomes;
}

/**
 * Verifica se um valor pode ser atribuído a uma variável cujo tipo anotado é
 * uma classe (issue #1505). Instâncias da classe e de suas subclasses, e `nulo`,
 * são aceitas.
 * @param {string} tipo O tipo anotado.
 * @param {unknown} valor O valor, já resolvido.
 * @param {(nome: string) => DescritorTipoClasse | undefined} buscarClasse Encontra a classe pelo nome.
 * @returns {boolean | undefined} `true` ou `false` quando a regra de classes se aplica;
 * `undefined` quando o tipo não é de classe, e as demais regras de tipos devem ser usadas.
 */
export function valorCompativelComTipoClasse(
    tipo: string,
    valor: unknown,
    buscarClasse: (nome: string) => DescritorTipoClasse | undefined
): boolean | undefined {
    if (valor === null || valor === undefined || tiposPrimitivos.includes(tipo)) {
        return undefined;
    }

    const classeAnotada = buscarClasse(tipo);
    if (valor instanceof ObjetoDeleguaClasse) {
        if (nomesHierarquiaClasse(valor.classe).has(tipo)) {
            return true;
        }

        // Tipos que não são classes conhecidas (por exemplo, interfaces, que não
        // existem em tempo de execução) não podem ser verificados: o objeto é aceito.
        return classeAnotada === undefined;
    }

    return classeAnotada === undefined ? undefined : false;
}

/**
 * Descreve o tipo de um valor para mensagens de erro: o nome da classe, para
 * instâncias de classes.
 * @param {unknown} valor O valor.
 * @returns {string | undefined} O nome da classe, ou `undefined` se o valor não é instância de classe.
 */
export function nomeClasseDoValor(valor: unknown): string | undefined {
    if (valor instanceof ObjetoDeleguaClasse) {
        return valor.classe.simboloOriginal?.lexema;
    }

    return undefined;
}
