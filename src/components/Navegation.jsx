import React from "react";
import { Link } from "react-router";

export function Navegation() {
    return (
        <>
            <nav>
                <Link to="/">Home</Link>
                <Link to="/listaclientes">Lista de clientes</Link>
            </nav>
        </>
    );
}
