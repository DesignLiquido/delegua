import { VisitanteComumInterface, SimboloInterface } from '../interfaces';
import { ConstrutoInterface } from '../interfaces/construtos/construto-interface';
import { Variavel } from './variavel';

/**
 * Construto de atribuição de um valor a um símbolo.
 */
export class Atribuir<TTipoSimbolo extends string = string> implements ConstrutoInterface {
    linha: number;
    hashArquivo: number;

    alvo: ConstrutoInterface;
    indice?: ConstrutoInterface;
    valor: ConstrutoInterface;
    simboloOperador?: SimboloInterface<TTipoSimbolo>;

    /**
     * Uma atribuição usada como valor (`1 + (x = 6)`) tem o tipo do valor atribuído (issue #1500).
     */
    tipo: string;

    constructor(
        hashArquivo: number,
        alvo: ConstrutoInterface,
        valor: ConstrutoInterface,
        indice?: ConstrutoInterface,
        simboloOperador?: SimboloInterface<TTipoSimbolo>
    ) {
        this.linha = Number(alvo.linha);
        this.hashArquivo = hashArquivo;

        this.alvo = alvo;
        this.valor = valor;
        this.tipo = valor?.tipo || 'qualquer';

        if (indice !== undefined) {
            if (!Atribuir.alvoSuportaIndice(alvo)) {
                throw new Error(
                    '`indice` só pode ser informado quando o alvo for uma variável de vetor ou dicionário.'
                );
            }

            this.indice = indice;
        }

        if (simboloOperador !== undefined) {
            this.simboloOperador = simboloOperador;
        }
    }

    /**
     * Se o alvo pode receber `indice`: uma variável de vetor, dicionário ou de tipo `qualquer`.
     * @param {ConstrutoInterface} alvo O alvo da atribuição.
     * @returns {boolean} Se o alvo suporta índice.
     */
    static alvoSuportaIndice(alvo: ConstrutoInterface): boolean {
        if (!(alvo instanceof Variavel)) {
            return false;
        }

        const tipoAlvo = alvo.tipo;
        return (
            tipoAlvo === 'vetor' ||
            tipoAlvo === 'dicionário' ||
            tipoAlvo === 'qualquer' ||
            !!tipoAlvo?.endsWith('[]')
        );
    }

    aceitar(visitante: VisitanteComumInterface): any {
        return visitante.visitarExpressaoDeAtribuicao(this);
    }

    paraTexto(): string {
        let indiceResolvido = 'índice=(não definido)';
        if (this.indice) {
            indiceResolvido = `índice=${this.indice.paraTexto()}`;
        }

        return `<atribuir alvo=${this.alvo.paraTexto()} ${indiceResolvido} valor=${this.valor.paraTexto()} />`;
    }

    paraTextoSaida(): string {
        throw new Error('Método não implementado.');
    }
}
