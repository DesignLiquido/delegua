import { SimboloInterface, VisitanteComumInterface } from '../interfaces';
import { ConstrutoInterface } from '../interfaces/construtos/construto-interface';

export class AtribuicaoPorIndice implements ConstrutoInterface {
    linha: number;
    hashArquivo: number;

    objeto: ConstrutoInterface;
    valor: ConstrutoInterface;
    indice: ConstrutoInterface;

    /**
     * Em atribuições compostas (`d["a"][0] += 1`), o operador. Nesse caso, `valor`
     * é um `Binario` cujo lado esquerdo é o próprio elemento (issue #1501).
     */
    simboloOperador?: SimboloInterface;

    /**
     * Uma atribuição usada como valor tem o tipo do valor atribuído (issue #1500).
     */
    tipo: string;

    constructor(
        hashArquivo: number,
        linha: number,
        objeto: ConstrutoInterface,
        indice: ConstrutoInterface,
        valor: ConstrutoInterface,
        simboloOperador?: SimboloInterface
    ) {
        this.linha = linha;
        this.hashArquivo = hashArquivo;

        this.objeto = objeto;
        this.indice = indice;
        this.valor = valor;
        this.tipo = valor?.tipo || 'qualquer';
        if (simboloOperador !== undefined) {
            this.simboloOperador = simboloOperador;
        }
    }

    async aceitar(visitante: VisitanteComumInterface): Promise<any> {
        return await visitante.visitarExpressaoAtribuicaoPorIndice(this);
    }

    paraTexto(): string {
        return (
            `<atribuição-por-índice objeto=${this.objeto.paraTexto()} ` +
            `índice=${this.indice.paraTexto()} ` +
            `valor=${this.valor.paraTexto()} ` +
            `/>`
        );
    }

    paraTextoSaida(): string {
        throw new Error('Método não implementado.');
    }
}
