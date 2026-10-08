import React from "react";
import { Link, useNavigate } from 'react-router'

export function Header() {
        const navigate = useNavigate();
    return (
        <header>
            <nav>
                <Link to="/">Home</Link>
                <Link to="/listaclientes">Lista de clientes</Link> 
                <br />
                <button onClick={() => navigate(-1)}>voltar</button>
            </nav>
        </header>
    )
}