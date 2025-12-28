package com.estn.mini_projet_banque_digitale.exceptions;

public class SoldeInsuffisant extends Exception {
    public SoldeInsuffisant(String soldeInsuffisant) {
        super(soldeInsuffisant);
    }
}
