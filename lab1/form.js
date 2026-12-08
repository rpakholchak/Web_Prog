'use strict';
document.getElementById('city-form').addEventListener('submit',function(event){
 event.preventDefault();
 const name=this.elements.userName.value.trim();
 const city=this.elements.proposedCity.value.trim();
 const reason=this.elements.reason.value.trim();
 const result=document.getElementById('form-result');
 result.hidden=false;
 if(!name||!city||reason.length<10){result.textContent='Заповніть ім’я та місто, а причину опишіть щонайменше 10 символами без крайніх пробілів.';return;}
 result.textContent=name+', пропозицію міста «'+city+'» перевірено. Це демонстрація: дані не надсилалися.';
});
