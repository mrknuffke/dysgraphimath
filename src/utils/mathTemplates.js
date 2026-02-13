
export const generateAdditionProblem = (num1, num2, startRow = 2, startCol = 2) => {
    const sNum1 = num1.toString();
    const sNum2 = num2.toString();
    const maxLength = Math.max(sNum1.length, sNum2.length);
    const data = {};

    // Right align numbers
    // Row 1: num1
    for (let i = 0; i < sNum1.length; i++) {
        const col = startCol + maxLength - sNum1.length + i;
        data[`${startRow},${col}`] = sNum1[i];
    }

    // Row 2: Operator + num2
    data[`${startRow + 1},${startCol - 1}`] = '+';
    for (let i = 0; i < sNum2.length; i++) {
        const col = startCol + maxLength - sNum2.length + i;
        data[`${startRow + 1},${col}`] = sNum2[i];
    }

    // Row 3: Divider line (simulated with underscores for now or handled by renderer)
    // For now we will leave it empty for the user to fill or we could add a special 'divider' type later.

    return data;
};
