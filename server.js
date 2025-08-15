const express = require('express')
const dbConnect = require('./dbConnect')
const app = express()
app.use(express.json())
const path = require('path')
const userRoute = require('./routes/usersRoute')
const transactionsRoute = require('./routes/transactionsRoute')
const budgetRoute = require('./routes/budgetRoute');
app.use('/api/budgets/', budgetRoute);
app.use('/api/users/' , userRoute)
app.use('/api/transactions/' , transactionsRoute)
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);
    console.log('Query params:', req.query);
    console.log('Body:', req.body);
    next();
  });
const port = 5000

if(process.env.NODE_ENV === 'production')
{
    app.use('/' , express.static('client/build'))

    app.get('*' , (req, res)=>{
        res.sendFile(path.resolve(__dirname, 'client/build/index.html'))
    })
}

app.listen(port, () => console.log(`Node JS Server started at port ${port}!`))