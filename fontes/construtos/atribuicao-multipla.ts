import { VisitanteComumInterface, SimboloInterface } from '../interfaces';
import { ConstrutoInterface } from '../interfaces/construtos/construto-interface';
import { Variavel } from './variavel';

/**
 * Construto de atribuição múltipla a variáveis já declaradas, como em
 * `a, b = 10, 20`. A atribuição é simultânea: todos os valores à direita são
 * avaliados antes de qualquer variável receber valor, de modo que
 * `a, b = b, a` troca os valores de `a` e `b` (issue #1508).
 */
export class AtribuicaoMultipla implements ConstrutoInterface {
    linha: number;
    hashArquivo: number;

    alvos: Variavel[];
    valores: ConstrutoInterface[];
    simboloOperador: SimboloInterface;

    constructor(
        hashArquivo: number,
        alvos: Variavel[],
        valores: ConstrutoInterface[],
        simboloOperador: SimboloInterface
    ) {
        this.linha = Number(alvos[0].linha);
        this.hashArquivo = hashArquivo;

        this.alvos = alvos;
        this.valores = valores;
        this.simboloOperador = simboloOperador;
    }

    aceitar(visitante: VisitanteComumInterface): Promise<unknown> | void {
        // O método de visita é opcional na interface: visitantes de outros
        // pacotes podem não implementá-lo.
        if (visitante.visitarExpressaoAtribuicaoMultipla === undefined) {
            throw new Error(
                `Atribuição múltipla não é suportada por ${visitante.constructor.name}.`
            );
        }

        return visitante.visitarExpressaoAtribuicaoMultipla(this);
    }

    paraTexto(): string {
        const alvos = this.alvos.map((alvo) => alvo.paraTexto()).join(' ');
        const valores = this.valores.map((valor) => valor.paraTexto()).join(' ');
        return `<atribuição-múltipla alvos=(${alvos}) valores=(${valores}) />`;
    }

    paraTextoSaida(): string {
        const alvos = this.alvos.map((alvo) => alvo.simbolo.lexema).join(', ');
        const valores = this.valores.map((valor) => valor.paraTextoSaida()).join(', ');
        return `${alvos} = ${valores}`;
    }
}
