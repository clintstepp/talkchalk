// Climbing grades pulled from this URL: https://www.mountainproject.com/international-climbing-grades
/* 
In the console of the browser:
let tds = document.querySelectorAll('.col-md-3 tbody tr td:nth-child([INSERT_COLUMN_NUMBER__HERE])');
let uniqueValues = [...new Set(Array.from(tds).map(td => td.textContent.trim()))];

let result = uniqueValues.map(value => {
    return {
        name: value,
        value: value
    };
});
console.log(result);
==================================================================================
let tds = document.querySelectorAll('.col-md-6.col-xs-12.mb-1 tbody tr td:nth-child([INSERT_COLUMN_NUMBER__HERE])');
let result = [...new Set(Array.from(tds).map(td => td.textContent.trim()))];
console.log(result);
*/
