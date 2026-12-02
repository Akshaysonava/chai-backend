import 'dotenv/config'
import express from 'express'


const app = express()
const port = process.env.PORT  || 3000
app.use(express.json())

let teaData = []
let nextId = 1

app.post('/teas', (req, res) => {
    const {name, price} =  req.body
    const newTea = {id: nextId++, name, price}
    teaData.push(newTea)
    res.status(201).send(newTea)
})

app.get('/teas', (req, res) => {
    res.status(200).send(teaData)
})

app.get('/teas/:id', (req, res) => {
    const tea = teaData.find(t => t.id === parseInt(req.params.id))
    if(!tea) {
        return res.status(404).send("Tea not Found ")
    }
    res.status(200).send(tea)
})

// update Tea
app.put('/teas/:id', (req, res) => {
      const tea = teaData.find(t => t.id === parseInt(req.params.id))
    if(!tea) {
        return res.status(404).send("Tea not Found ")
    }
    const {name, price } = req.body
    tea.name =  name
    tea.price = price
    res.send(200).send(tea)
})

// delete Tea

app.delete('/teas/:id', (req, res) => {
    const index = teaData.findIndex(t => t.id === parseInt(req.params.id))
    if(index == -1) {
        return res.status(404).send("Tea nto Found")
    }
    teaData.splice(index, 1)
    return  res.status(204).send('deleted')
})


app.listen(port, () => {
    console.log(`Server is ruuning at port ${port} ....`);
    
})