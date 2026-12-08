

const slider = document.querySelector(`.Slider`)
const button = document.querySelector(`.Slider-card--pink`)
const blueCard = document.querySelector(`.Slider-card--blue`)


console.log(slider)
console.log(button)

button.addEventListener(`click` , ( e ) =>{
    console.clear()
    console.log(`Haciendo click en Read More`)

    slider.classList.toggle(`Slider--flipped`)
})

blueCard.addEventListener(`click`, (e)=>{
    console.clear()
    console.log(`Haciendo click en What I do`)

    slider.classList.toggle(`Slider--flipped`)
})