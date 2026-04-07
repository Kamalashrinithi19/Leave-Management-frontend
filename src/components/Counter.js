import { useState, useEffect } from "react";

function Counter(){
    const [count, setCount] = useState(0);

    useEffect(()=>{
        console.log("Cout updated: ", count);
    }, [count]);

    return(
        <div>
            <h2> Count: {count} </h2>
            <button onClick={() => setCount(count+1)}>
                Increase
            </button>
            <button onClick={() => setCount(0)}>
                Reset
            </button>
        </div>
    );
}

export default Counter;