require('dotenv').config()
const express=require('express')
const axios=require('axios')

const app=express()

const PORT =process.env.PORT || 3000
const COMMISSION_RATE= parseFloat(process.env.COMMISSION_RATE) ||0.0001
const BINANCE_API_URL='https://api.binance.com/api/v3/ticker/bookTicker?symbol=BTCUSDT'

let priceData={
    bid:null,
    ask:null,
    mid:null,
    updateAt:null,
}

const fetchAndCalculatePrice=async ()=>{
    try{
        console.log('Fetching price from Binance...')
        const response= await axios.get(BINANCE_API_URL)
        const {bidPrice, askPrice}=response.data 

        const originalBid=parseFloat(bidPrice)
        const originalAsk= parseFloat(askPrice)

        const finalBid = originalBid *(1 - COMMISSION_RATE);
        const finalAsk = originalAsk *(1 + COMMISSION_RATE);
        const midPrice = (finalBid+finalAsk) /2

        priceData ={
            bid:finalBid.toFixed(2),
            ask:finalAsk.toFixed(2),
            mid:midPrice.toFixed(2),
            updateAt:new Date().toISOString()
        }
        console.log('Price updated successfully',priceData)
    }
    catch (error) {
        console.log('Error fetching price from Binance:',error.message)
    }
}

app.get ('/price',(req,res)=>{
  if(priceData.bid){
    res.json(priceData);
  }else{
    res.status(503).json({error:'Price data is not available yet. Please try again in a moment.'})
  }
})

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);

  const updateInterval = parseInt(process.env.UPDATE_INTERVAL, 10) || 10000;

  fetchAndCalculatePrice();

  setInterval(fetchAndCalculatePrice, updateInterval);

  console.log(`Price will be updated every ${updateInterval / 1000} seconds.`);
});