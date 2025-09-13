class ScientificCalculator {
    constructor() {
        this.currentExpression = '';
        this.currentResult = '0';
        this.memory = 0;
        this.history = [];
        this.angleMode = 'DEG'; // DEG or RAD
        this.lastResult = 0;
        this.shouldResetDisplay = false;
        
        this.initializeElements();
        this.attachEventListeners();
        this.loadHistory();
        this.updateDisplay(); // Initialize display
    }

    initializeElements() {
        this.expressionDisplay = document.getElementById('expressionDisplay');
        this.resultDisplay = document.getElementById('resultDisplay');
        this.memoryIndicator = document.getElementById('memoryIndicator');
        this.angleModeIndicator = document.getElementById('angleMode');
        this.copyBtn = document.getElementById('copyBtn');
        this.historyToggle = document.getElementById('historyToggle');
        this.historyPanel = document.getElementById('historyPanel');
        this.historyList = document.getElementById('historyList');
        this.clearHistoryBtn = document.getElementById('clearHistory');
        
        // Ensure elements exist
        if (!this.expressionDisplay || !this.resultDisplay) {
            console.error('Display elements not found');
            return;
        }
    }

    attachEventListeners() {
        // Button click events
        document.querySelectorAll('.btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleButtonClick(e));
        });

        // Keyboard events
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));

        // Copy button
        if (this.copyBtn) {
            this.copyBtn.addEventListener('click', () => this.copyResult());
        }

        // History toggle
        if (this.historyToggle) {
            this.historyToggle.addEventListener('click', () => this.toggleHistory());
        }

        // Clear history
        if (this.clearHistoryBtn) {
            this.clearHistoryBtn.addEventListener('click', () => this.clearHistory());
        }

        // History item clicks
        if (this.historyList) {
            this.historyList.addEventListener('click', (e) => {
                if (e.target.closest('.history-item')) {
                    this.useHistoryResult(e.target.closest('.history-item'));
                }
            });
        }
    }

    handleButtonClick(e) {
        const btn = e.currentTarget;
        const number = btn.dataset.number;
        const operator = btn.dataset.operator;
        const func = btn.dataset.function;
        const action = btn.dataset.action;
        const memory = btn.dataset.memory;
        const constant = btn.dataset.constant;

        this.addRippleEffect(btn);

        if (number !== undefined) {
            this.appendNumber(number);
        } else if (operator !== undefined) {
            this.appendOperator(operator);
        } else if (func !== undefined) {
            this.applyFunction(func);
        } else if (action !== undefined) {
            this.performAction(action);
        } else if (memory !== undefined) {
            this.performMemoryAction(memory);
        } else if (constant !== undefined) {
            this.appendConstant(constant);
        }
    }

    handleKeyboard(e) {
        const key = e.key;
        
        // Prevent default for calculator keys
        if (/[0-9+\-*/().=]/.test(key) || key === 'Enter' || key === 'Escape' || key === 'Backspace') {
            e.preventDefault();
        }

        if (/[0-9]/.test(key)) {
            this.appendNumber(key);
        } else if (['+', '-', '*', '/'].includes(key)) {
            this.appendOperator(key);
        } else if (['(', ')'].includes(key)) {
            this.appendOperator(key);
        } else if (key === '.') {
            this.appendOperator('.');
        } else if (key === 'Enter' || key === '=') {
            this.performAction('equals');
        } else if (key === 'Escape') {
            this.performAction('allClear');
        } else if (key === 'Backspace') {
            this.performAction('backspace');
        } else if (e.ctrlKey && key === 'c') {
            this.copyResult();
        }
    }

    addRippleEffect(element) {
        element.style.transform = 'scale(0.95)';
        setTimeout(() => {
            element.style.transform = '';
        }, 100);
    }

    appendNumber(number) {
        if (this.shouldResetDisplay) {
            this.currentExpression = '';
            this.shouldResetDisplay = false;
        }
        
        this.currentExpression += number;
        this.updateDisplay();
    }

    appendOperator(operator) {
        if (this.shouldResetDisplay && /[+\-*/^]/.test(operator)) {
            this.currentExpression = this.currentResult;
            this.shouldResetDisplay = false;
        }
        
        // Convert display operators to calculation operators
        if (operator === '×') operator = '*';
        if (operator === '÷') operator = '/';
        
        this.currentExpression += operator;
        this.updateDisplay();
    }

    appendConstant(constant) {
        if (this.shouldResetDisplay) {
            this.currentExpression = '';
            this.shouldResetDisplay = false;
        }
        
        const value = constant === 'pi' ? Math.PI : Math.E;
        this.currentExpression += value;
        this.updateDisplay();
    }

    applyFunction(func) {
        let value = parseFloat(this.currentResult);
        
        if (this.currentExpression && !this.shouldResetDisplay) {
            try {
                value = this.evaluateExpression(this.currentExpression);
            } catch (e) {
                value = parseFloat(this.currentResult);
            }
        }

        let result;

        try {
            switch (func) {
                case 'sin':
                    result = Math.sin(this.toRadians(value));
                    break;
                case 'cos':
                    result = Math.cos(this.toRadians(value));
                    break;
                case 'tan':
                    result = Math.tan(this.toRadians(value));
                    break;
                case 'ln':
                    if (value <= 0) throw new Error('Invalid input for ln');
                    result = Math.log(value);
                    break;
                case 'log':
                    if (value <= 0) throw new Error('Invalid input for log');
                    result = Math.log10(value);
                    break;
                case 'sqrt':
                    if (value < 0) throw new Error('Invalid input for sqrt');
                    result = Math.sqrt(value);
                    break;
                case 'cbrt':
                    result = Math.cbrt(value);
                    break;
                case 'square':
                    result = value * value;
                    break;
                case 'factorial':
                    if (value < 0 || !Number.isInteger(value)) {
                        throw new Error('Invalid input for factorial');
                    }
                    result = this.factorial(value);
                    break;
                case 'exp':
                    result = Math.exp(value);
                    break;
                case 'power':
                    this.currentExpression = value + '^(';
                    this.updateDisplay();
                    return;
            }

            result = this.formatResult(result);
            this.setResult(result, `${func}(${value})`);
        } catch (error) {
            this.showError('Error');
        }
    }

    performAction(action) {
        switch (action) {
            case 'equals':
                this.calculate();
                break;
            case 'clear':
                this.clear();
                break;
            case 'allClear':
                this.allClear();
                break;
            case 'backspace':
                this.backspace();
                break;
            case 'toggleMode':
                this.toggleAngleMode();
                break;
        }
    }

    performMemoryAction(action) {
        const currentValue = parseFloat(this.currentResult) || 0;
        
        switch (action) {
            case 'store':
                this.memory = currentValue;
                this.updateMemoryIndicator();
                break;
            case 'recall':
                this.setResult(this.memory.toString());
                break;
            case 'clear':
                this.memory = 0;
                this.updateMemoryIndicator();
                break;
            case 'add':
                this.memory += currentValue;
                this.updateMemoryIndicator();
                break;
            case 'subtract':
                this.memory -= currentValue;
                this.updateMemoryIndicator();
                break;
        }
    }

    calculate() {
        if (!this.currentExpression) return;

        try {
            const result = this.evaluateExpression(this.currentExpression);
            const formattedResult = this.formatResult(result);
            
            this.addToHistory(this.currentExpression, formattedResult);
            this.setResult(formattedResult, this.currentExpression);
            
        } catch (error) {
            this.showError('Error');
        }
    }

    evaluateExpression(expression) {
        // Replace constants with actual values
        expression = expression.replace(/π/g, Math.PI.toString());
        expression = expression.replace(/e/g, Math.E.toString());
        
        // Handle power operations (^)
        expression = expression.replace(/(\d+(?:\.\d+)?)\^(\d+(?:\.\d+)?)/g, 'Math.pow($1, $2)');
        expression = expression.replace(/(\d+(?:\.\d+)?)\^\(([^)]+)\)/g, 'Math.pow($1, $2)');
        
        // Replace display operators
        expression = expression.replace(/×/g, '*');
        expression = expression.replace(/÷/g, '/');
        
        // Basic validation
        if (!this.isValidExpression(expression)) {
            throw new Error('Invalid expression');
        }
        
        try {
            // Use Function constructor for safer evaluation
            const result = new Function('return ' + expression)();
            
            if (!isFinite(result)) {
                throw new Error('Invalid result');
            }
            
            return result;
        } catch (e) {
            throw new Error('Calculation error');
        }
    }

    isValidExpression(expression) {
        // Check for valid characters and balanced parentheses
        const validChars = /^[\d+\-*/.() \s]+$/;
        return validChars.test(expression) && this.hasBalancedParentheses(expression);
    }

    hasBalancedParentheses(expression) {
        let count = 0;
        for (const char of expression) {
            if (char === '(') count++;
            if (char === ')') count--;
            if (count < 0) return false;
        }
        return count === 0;
    }

    factorial(n) {
        if (n > 170) throw new Error('Number too large');
        if (n === 0 || n === 1) return 1;
        
        let result = 1;
        for (let i = 2; i <= n; i++) {
            result *= i;
        }
        return result;
    }

    toRadians(degrees) {
        return this.angleMode === 'DEG' ? (degrees * Math.PI) / 180 : degrees;
    }

    formatResult(result) {
        if (!isFinite(result)) return 'Error';
        
        // Handle very small numbers
        if (Math.abs(result) < 1e-10 && result !== 0) {
            return result.toExponential(6);
        }
        
        // Handle very large numbers
        if (Math.abs(result) >= 1e12) {
            return result.toExponential(6);
        }
        
        // Format to remove unnecessary decimals
        return parseFloat(result.toPrecision(12)).toString();
    }

    setResult(result, expression = null) {
        this.currentResult = result.toString();
        this.lastResult = parseFloat(result) || 0;
        
        if (expression) {
            this.currentExpression = expression;
        }
        
        this.shouldResetDisplay = true;
        this.updateDisplay();
        this.highlightResult();
    }

    showError(message) {
        this.currentResult = message;
        this.updateDisplay();
        if (this.resultDisplay) {
            this.resultDisplay.classList.add('error');
            
            setTimeout(() => {
                this.resultDisplay.classList.remove('error');
            }, 1000);
        }
    }

    clear() {
        this.currentExpression = '';
        this.updateDisplay();
    }

    allClear() {
        this.currentExpression = '';
        this.currentResult = '0';
        this.shouldResetDisplay = false;
        this.updateDisplay();
    }

    backspace() {
        if (this.shouldResetDisplay || this.currentExpression.length <= 1) {
            this.currentExpression = '';
        } else {
            this.currentExpression = this.currentExpression.slice(0, -1);
        }
        this.updateDisplay();
    }

    toggleAngleMode() {
        this.angleMode = this.angleMode === 'DEG' ? 'RAD' : 'DEG';
        
        if (this.angleModeIndicator) {
            this.angleModeIndicator.textContent = this.angleMode;
        }
        
        // Update the toggle button text
        const toggleBtn = document.querySelector('[data-action="toggleMode"]');
        if (toggleBtn) {
            toggleBtn.textContent = this.angleMode;
        }
    }

    updateDisplay() {
        if (this.expressionDisplay) {
            this.expressionDisplay.textContent = this.currentExpression || '0';
        }
        
        if (this.resultDisplay) {
            this.resultDisplay.textContent = this.currentResult || '0';
            this.autoResizeText();
        }
    }

    autoResizeText() {
        if (!this.resultDisplay) return;
        
        const maxLength = 15;
        if (this.currentResult.length > maxLength) {
            this.resultDisplay.style.fontSize = '24px';
        } else {
            this.resultDisplay.style.fontSize = '30px';
        }
    }

    highlightResult() {
        if (this.resultDisplay) {
            this.resultDisplay.classList.add('highlight');
            setTimeout(() => {
                this.resultDisplay.classList.remove('highlight');
            }, 500);
        }
    }

    updateMemoryIndicator() {
        if (this.memoryIndicator) {
            if (this.memory !== 0) {
                this.memoryIndicator.classList.remove('hidden');
            } else {
                this.memoryIndicator.classList.add('hidden');
            }
        }
    }

    addToHistory(expression, result) {
        const historyItem = {
            expression,
            result,
            timestamp: new Date().toLocaleTimeString()
        };
        
        this.history.unshift(historyItem);
        
        // Keep only last 10 items
        if (this.history.length > 10) {
            this.history = this.history.slice(0, 10);
        }
        
        this.updateHistoryDisplay();
    }

    updateHistoryDisplay() {
        if (!this.historyList) return;
        
        if (this.history.length === 0) {
            this.historyList.innerHTML = '<div class="no-history">No calculations yet</div>';
            return;
        }
        
        this.historyList.innerHTML = this.history.map(item => `
            <div class="history-item" data-result="${item.result}">
                <div class="history-expression">${item.expression}</div>
                <div class="history-result">= ${item.result}</div>
            </div>
        `).join('');
    }

    toggleHistory() {
        if (!this.historyPanel || !this.historyToggle) return;
        
        const isHidden = this.historyPanel.classList.contains('hidden');
        
        if (isHidden) {
            this.historyPanel.classList.remove('hidden');
            this.historyToggle.textContent = 'History ▲';
        } else {
            this.historyPanel.classList.add('hidden');
            this.historyToggle.textContent = 'History ▼';
        }
    }

    clearHistory() {
        this.history = [];
        this.updateHistoryDisplay();
    }

    useHistoryResult(historyItem) {
        const result = historyItem.dataset.result;
        this.setResult(result);
    }

    copyResult() {
        const textToCopy = this.currentResult;
        
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(textToCopy).then(() => {
                this.showCopyFeedback();
            }).catch(() => {
                this.fallbackCopy(textToCopy);
            });
        } else {
            this.fallbackCopy(textToCopy);
        }
    }

    fallbackCopy(text) {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        textArea.select();
        
        try {
            document.execCommand('copy');
            this.showCopyFeedback();
        } catch (err) {
            console.error('Copy failed');
        }
        
        document.body.removeChild(textArea);
    }

    showCopyFeedback() {
        if (this.copyBtn) {
            const originalText = this.copyBtn.textContent;
            this.copyBtn.textContent = '✓';
            setTimeout(() => {
                this.copyBtn.textContent = originalText;
            }, 1000);
        }
    }

    loadHistory() {
        // Initialize empty history since localStorage is not available
        this.history = [];
        this.updateHistoryDisplay();
    }
}

// Initialize calculator when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    try {
        window.calculator = new ScientificCalculator();
    } catch (error) {
        console.error('Calculator initialization failed:', error);
    }
});