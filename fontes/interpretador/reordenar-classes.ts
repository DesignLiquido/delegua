import { Classe, Declaracao } from '../declaracoes';

/**
 * Obtém o nome de uma referência a classe usada em `herda` ou `mistura`.
 * @param referencia A referência (normalmente um construto `Variavel`).
 * @returns O nome da classe, ou `undefined` se não puder ser determinado.
 */
function nomeReferenciaClasse(referencia: any): string | undefined {
    if (!referencia) return undefined;
    if (typeof referencia === 'string') return referencia;
    return referencia.simbolo?.lexema ?? referencia.lexema;
}

/**
 * Reordena declarações de classes para que cada classe seja definida depois
 * das classes das quais herda ou que mistura, quando essas estão declaradas
 * mais adiante no mesmo bloco (por exemplo, `classe A herda B { }` antes de
 * `classe B { }`). As demais declarações mantêm sua ordem original, e cada
 * classe só é movida para imediatamente antes da primeira classe que depende dela.
 *
 * Dependências circulares não são resolvidas: a ordem original é mantida e o
 * erro aparece em tempo de execução.
 * @param declaracoes As declarações de um bloco.
 * @returns As declarações reordenadas, ou o próprio vetor se nada mudou.
 */
export function reordenarClassesPorHeranca(declaracoes: Declaracao[]): Declaracao[] {
    if (!declaracoes || declaracoes.length < 2) {
        return declaracoes;
    }

    const classesPorNome = new Map<string, Classe>();
    for (const declaracao of declaracoes) {
        if (declaracao instanceof Classe && !classesPorNome.has(declaracao.simbolo.lexema)) {
            classesPorNome.set(declaracao.simbolo.lexema, declaracao);
        }
    }

    if (classesPorNome.size < 2) {
        return declaracoes;
    }

    const emitidas = new Set<Declaracao>();
    const emVisita = new Set<Classe>();
    const resultado: Declaracao[] = [];
    let houveMudanca = false;

    const emitirClasse = (classe: Classe): void => {
        if (emitidas.has(classe) || emVisita.has(classe)) {
            return;
        }

        emVisita.add(classe);
        const dependencias = [...(classe.superClasses || []), ...(classe.mesclas || [])];
        for (const dependencia of dependencias) {
            const nome = nomeReferenciaClasse(dependencia);
            const classeDependencia = nome ? classesPorNome.get(nome) : undefined;
            if (classeDependencia && !emitidas.has(classeDependencia)) {
                houveMudanca = true;
                emitirClasse(classeDependencia);
            }
        }
        emVisita.delete(classe);

        emitidas.add(classe);
        resultado.push(classe);
    };

    for (const declaracao of declaracoes) {
        if (emitidas.has(declaracao)) {
            continue;
        }

        if (declaracao instanceof Classe) {
            emitirClasse(declaracao);
        } else {
            emitidas.add(declaracao);
            resultado.push(declaracao);
        }
    }

    return houveMudanca ? resultado : declaracoes;
}
