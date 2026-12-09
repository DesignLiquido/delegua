import { InformacaoElementoSintatico } from '../informacao-elemento-sintatico';

export interface PrimitivaInterface {
    tipoRetorno: string;
    argumentos: InformacaoElementoSintatico[];
    implementacao: Function;
    assinaturaFormato?: string;
    documentacao?: string;
    exemploCodigo?: string;
    subtiposSuportados?: string[];
    /**
     * Se verdadeiro, o último argumento aceita uma quantidade arbitrária de valores
     * (ex.: `vetor.concatenar(...outrosVetores)`), e a quantidade máxima de argumentos
     * não é verificada.
     */
    variadico?: boolean;
}
