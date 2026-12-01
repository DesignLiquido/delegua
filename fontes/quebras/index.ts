export class Quebra {
    preservarEscopo: boolean;

    constructor() {
        this.preservarEscopo = false;
    }
}

export class RetornoQuebra extends Quebra {
    valor: any;
    tipo: string;

    constructor(valor: any, tipo: string = 'qualquer') {
        super();
        this.valor = valor;
        this.tipo = tipo;
    }
}

export class SustarQuebra extends Quebra {}

export class ContinuarQuebra extends Quebra {}

/**
 * Obtém a quebra (`retorna`, `sustar` ou `continua`) do resultado da execução de um bloco, se houver.
 * @param resultado O resultado, que pode ser a própria quebra ou um resultado parcial que a contém.
 * @returns A quebra, ou indefinido.
 */
export function obterQuebra(resultado: any): Quebra | undefined {
    if (resultado instanceof Quebra) return resultado;
    if (resultado?.valorRetornado instanceof Quebra) return resultado.valorRetornado;
    return undefined;
}
