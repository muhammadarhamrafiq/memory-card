import { useEffect, useState } from "react"
import "./app.css"

const PokeColorMap = {
    red: "#FF5959",
    blue: "#3B4CCA",
    green: "#7AC74C",
    yellow: "#FFDE00",
    purple: "#A33EA1",
    brown: "#B1736C",
    gray: "#A8A77A",
    pink: "#F4BDC9",
    black: "#303943",
    white: "#F7F7F7",
};

export default function App() {
    const [score, setScore] = useState(0);
    const [bestScore, setBestScore] = useState(0);
    const [pokemons, setPokemons] = useState([])

    const increaseScore = (name) =>{
        const pokemon = pokemons.filter(pokemon => pokemon.name === name)[0]
        if(pokemon.clicked)
            gameOver()
        else{
            setScore(score+1)
            setPokemons(prev =>( 
                prev.map(pokemon => (pokemon.name !== name ? pokemon : {...pokemon, clicked: true})).sort(
                    () => Math.random() - 0.5
                )
            ))
        }
    };
    
    const gameOver = () => {
        setPokemons(prev => prev.map(pokemon => ({...pokemon, clicked: false})).sort(()=>Math.random()-0.5))
        setBestScore(score > bestScore ? score : bestScore)
        setScore(0)
    }

    useEffect(() => {
        fetch("https://pokeapi.co/api/v2/pokemon?limit=12").then((res) => {
            return res.json()
        }).then((data) => {
            const rawPokemons = data.results.map((pokemon)=>({
                ...pokemon,
                clicked: false
            }))
            setPokemons(rawPokemons)
        }).catch(err => {
            console.log(err)
        })
    }, [])

    return (
        <>
            <header className="my-4 mx-20 flex items-center justify-between">
                <div>
                    <h1 className="text-white text-9xl font-typological">Pokemon</h1>
                    <p className="text-white text-lg">Score by selecting a card and remember not to select any card twice!</p>
                </div>
                <div className="bg-white px-4 py-2 rounded-md">
                    <span className="text-xl">Score: {score}</span>
                    <br />
                    <span className="text-xl">Best Score: {bestScore}</span>
                </div>
            </header>

            <div className="px-20">
                {
                    pokemons.length == 0 ?
                        <p>Loading...</p> :
                        <CardGrid pokemons={pokemons} increaseScore={increaseScore}/>
                }
            </div>
        </>
    )
}

function CardGrid({pokemons, increaseScore}) {
    return (
        <div className="grid grid-cols-6 gap-8">
            {
                pokemons.map(pokemon => (
                    <Card key={pokemon.name} name={pokemon.name} url={pokemon.url} increaseScore={increaseScore}/>
                ))
            }
        </div>
    )
}

function Card({ name, url, increaseScore}) {
    const [image, setImage] = useState("")
    const [color, setColor] = useState("black")

    useEffect(() => {
        fetch(url).then(res => res.json()).then(data => {
            setImage(data.sprites.other["official-artwork"].front_default)
            fetch(data.species.url).then(res => res.json()).then(data => {
                setColor(PokeColorMap[data.color.name])
            })
        })
    }, [])


    return (
        <div 
            style={{
                background: `linear-gradient(135deg, #000 0%, ${color}90 100%)`,
                '--shadow-color': `${color}`
            }}
            className="card rounded-sm px-8 py-16"
            onClick={()=>increaseScore(name)}
        >
            <div>
                {
                    image !== "" && <img src={image} alt="loading..." />
                }
            </div>
            <h2 className="text-center text-white font-light text-4xl uppercase">{name}</h2>
        </div>
    )
}
