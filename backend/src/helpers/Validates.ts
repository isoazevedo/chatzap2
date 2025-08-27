
export const ValidateContactNumber = (contactNumber:string) => {
    const numberDDI = contactNumber.substring(0, 2);
    const numberDDD = contactNumber.substring(2, 4);
    let number = contactNumber.substring(4, 13)
    const secondDigit = contactNumber.substring(5, 6);
    if (numberDDI === "55" && parseInt(numberDDD) <= 30) { // 5529984080054
        if (number.length == 8) {                            // 552984080054                         
            number = `9${number}`;
        } 
    }

    if (numberDDI === "55" && parseInt(numberDDD) > 30 && number.length > 8 && (secondDigit ==="8" ||secondDigit ==="9" )) {
        number = number.substr(-8, 8);
    } else {
        number = number

    }

    return numberDDI+numberDDD+number
}
