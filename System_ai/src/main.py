from fastapi import FastAPI 


app = FastAPI() 
@app.get("/helowapplication") 
async def application() : 
    return {
        "message" : "helow application"
    }

