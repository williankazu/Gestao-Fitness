
        // Dados e Estado
        let foods = JSON.parse(localStorage.getItem('fitfood_meals') || '[]');
        let editingId = null;
        let currentFilter = 'all';

        const tips = [
            {
                icon: '💧',
                text: 'Beba pelo menos 2 litros de água por dia',
                category: 'Hidratação'
            },
            {
                icon: '🍎',
                text: 'Consuma 5 porções de frutas e vegetais diariamente',
                category: 'Nutrição'
            },
            {
                icon: '🥗',
                text: 'Prefira alimentos integrais e naturais',
                category: 'Alimentação'
            },
            {
                icon: '⏰',
                text: 'Faça refeições a cada 3-4 horas',
                category: 'Rotina'
            },
            {
                icon: '🏋️',
                text: 'Combine boa alimentação com exercícios físicos',
                category: 'Fitness'
            },
            {
                icon: '🥤',
                text: 'Evite bebidas açucaradas e refrigerantes',
                category: 'Saúde'
            },
            {
                icon: '🌙',
                text: 'Evite refeições pesadas 2-3h antes de dormir',
                category: 'Descanso'
            },
            {
                icon: '🍗',
                text: 'Inclua proteínas em todas as refeições',
                category: 'Proteína'
            }
        ];

        // Inicialização
        document.addEventListener('DOMContentLoaded', function() {
            document.getElementById('foodDate').valueAsDate = new Date();
            renderFoodList();
            renderCalendar();
            renderTips();
            updateStats();
        });

        // Formulário
        document.getElementById('foodForm').addEventListener('submit', function(e) {
            e.preventDefault();
            
            const food = {
                id: editingId || Date.now(),
                name: document.getElementById('foodName').value,
                category: document.getElementById('foodCategory').value,
                calories: parseInt(document.getElementById('foodCalories').value),
                quantity: document.getElementById('foodQuantity').value,
                date: document.getElementById('foodDate').value,
                notes: document.getElementById('foodNotes').value,
                selected: false
            };

            if (editingId) {
                const index = foods.findIndex(f => f.id === editingId);
                foods[index] = food;
                editingId = null;
                document.getElementById('submitBtnText').textContent = 'Adicionar';
            } else {
                foods.push(food);
            }

            saveFoods();
            resetForm();
            renderFoodList();
            renderCalendar();
            updateStats();
            showNotification('Alimento salvo com sucesso!', 'success');
        });

        function saveFoods() {
            localStorage.setItem('fitfood_meals', JSON.stringify(foods));
        }

        function resetForm() {
            document.getElementById('foodForm').reset();
            document.getElementById('foodDate').valueAsDate = new Date();
            editingId = null;
            document.getElementById('submitBtnText').textContent = 'Adicionar';
        }

        function renderFoodList() {
            const foodList = document.getElementById('foodList');
            let filteredFoods = foods;

            if (currentFilter !== 'all') {
                filteredFoods = foods.filter(f => f.category === currentFilter);
            }

            if (filteredFoods.length === 0) {
                foodList.innerHTML = '<p class="has-text-centered has-text-grey">Nenhum alimento encontrado.</p>';
                return;
            }

            foodList.innerHTML = filteredFoods.map(food => `
                <div class="food-item ${food.selected ? 'selected' : ''}" id="food-${food.id}">
                    <div class="is-flex is-justify-content-space-between is-align-items-center">
                        <div class="is-flex is-align-items-center" style="gap: 1rem;">
                            <input type="checkbox" ${food.selected ? 'checked' : ''} 
                                   onchange="toggleSelect(${food.id})" 
                                   style="width: 20px; height: 20px; cursor: pointer;">
                            <div>
                                <div class="is-flex is-align-items-center" style="gap: 0.5rem;">
                                    <strong style="font-size: 1.1rem;">${food.name}</strong>
                                    <span class="category-badge badge-${food.category}">
                                        ${getCategoryIcon(food.category)} ${getCategoryName(food.category)}
                                    </span>
                                </div>
                                <div style="margin-top: 0.3rem;">
                                    <span class="tag is-light">🔥 ${food.calories} cal</span>
                                    <span class="tag is-light">📦 ${food.quantity}</span>
                                    <span class="tag is-light">📅 ${formatDate(food.date)}</span>
                                </div>
                                ${food.notes ? `<p style="margin-top: 0.5rem; color: #666; font-size: 0.9rem;">💭 ${food.notes}</p>` : ''}
                            </div>
                        </div>
                        <div class="buttons">
                            <button class="button is-small is-info is-light" onclick="editFood(${food.id})">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="button is-small is-danger is-light" onclick="deleteFood(${food.id})">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `).join('');
        }

        function getCategoryIcon(category) {
            const icons = {
                fruit: '🍎',
                vegetable: '🥬',
                protein: '🍗',
                grain: '🌾'
            };
            return icons[category] || '🍽️';
        }

        function getCategoryName(category) {
            const names = {
                fruit: 'Fruta',
                vegetable: 'Vegetal',
                protein: 'Proteína',
                grain: 'Grãos'
            };
            return names[category] || 'Outro';
        }

        function formatDate(dateString) {
            const date = new Date(dateString + 'T00:00:00');
            return date.toLocaleDateString('pt-BR');
        }

        function editFood(id) {
            const food = foods.find(f => f.id === id);
            if (!food) return;

            document.getElementById('foodName').value = food.name;
            document.getElementById('foodCategory').value = food.category;
            document.getElementById('foodCalories').value = food.calories;
            document.getElementById('foodQuantity').value = food.quantity;
            document.getElementById('foodDate').value = food.date;
            document.getElementById('foodNotes').value = food.notes || '';

            editingId = id;
            document.getElementById('submitBtnText').textContent = 'Atualizar';
            
            window.scrollTo({ top: 0, behavior: 'smooth' });
            showNotification('Editando alimento', 'info');
        }

        function deleteFood(id) {
            if (!confirm('Deseja realmente excluir este alimento?')) return;
            
            foods = foods.filter(f => f.id !== id);
            saveFoods();
            renderFoodList();
            renderCalendar();
            updateStats();
            showNotification('Alimento excluído', 'success');
        }

        function toggleSelect(id) {
            const food = foods.find(f => f.id === id);
            if (food) {
                food.selected = !food.selected;
                saveFoods();
                renderFoodList();
            }
        }

        function selectAll() {
            const allSelected = foods.every(f => f.selected);
            foods.forEach(f => f.selected = !allSelected);
            saveFoods();
            renderFoodList();
            showNotification(allSelected ? 'Todos desmarcados' : 'Todos selecionados', 'info');
        }

        function deleteSelected() {
            const selectedCount = foods.filter(f => f.selected).length;
            if (selectedCount === 0) {
                showNotification('Nenhum alimento selecionado', 'warning');
                return;
            }

            if (!confirm(`Deseja excluir ${selectedCount} alimento(s) selecionado(s)?`)) return;

            foods = foods.filter(f => !f.selected);
            saveFoods();
            renderFoodList();
            renderCalendar();
            updateStats();
            showNotification(`${selectedCount} alimento(s) excluído(s)`, 'success');
        }

        function filterByCategory(category) {
            currentFilter = category;
            
            // Atualizar botões ativos
            document.querySelectorAll('.filter-btn').forEach(btn => {
                btn.classList.remove('active');
            });
            event.target.classList.add('active');
            
            renderFoodList();
        }

        function searchFoods() {
            const searchTerm = document.getElementById('searchInput').value.toLowerCase();
            const foodItems = document.querySelectorAll('.food-item');
            
            foodItems.forEach(item => {
                const text = item.textContent.toLowerCase();
                if (text.includes(searchTerm)) {
                    item.style.display = '';
                } else {
                    item.style.display = 'none';
                }
            });
        }

        function renderCalendar() {
            const calendar = document.getElementById('calendar');
            const today = new Date();
            const currentMonth = today.getMonth();
            const currentYear = today.getFullYear();
            
            const firstDay = new Date(currentYear, currentMonth, 1);
            const lastDay = new Date(currentYear, currentMonth + 1, 0);
            const daysInMonth = lastDay.getDate();

            let html = `
                <div class="has-text-centered mb-3">
                    <strong style="font-size: 1.2rem;">
                        ${today.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
                    </strong>
                </div>
                <div style="display: grid; grid-template-columns: repeat(7, 1fr); gap: 0.3rem;">
            `;

            // Dias da semana
            ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].forEach(day => {
                html += `<div style="text-align: center; font-weight: bold; padding: 0.5rem;">${day}</div>`;
            });

            // Espaços vazios antes do primeiro dia
            const firstDayOfWeek = firstDay.getDay();
            for (let i = 0; i < firstDayOfWeek; i++) {
                html += '<div></div>';
            }

            // Dias do mês
            for (let day = 1; day <= daysInMonth; day++) {
                const date = new Date(currentYear, currentMonth, day);
                const dateString = date.toISOString().split('T')[0];
                const isToday = day === today.getDate();
                const hasMeals = foods.some(f => f.date === dateString);
                
                html += `
                    <div class="calendar-day ${isToday ? 'today' : ''} ${hasMeals ? 'has-meals' : ''}"
                         onclick="filterByDate('${dateString}')">
                        ${day}
                    </div>
                `;
            }

            html += '</div>';
            calendar.innerHTML = html;
        }

        function filterByDate(date) {
            const mealsOnDate = foods.filter(f => f.date === date);
            
            if (mealsOnDate.length === 0) {
                showNotification('Nenhuma refeição nesta data', 'info');
                return;
            }

            const modal = document.createElement('div');
            modal.className = 'modal is-active';
            modal.innerHTML = `
                <div class="modal-background" onclick="this.parentElement.remove()"></div>
                <div class="modal-card">
                    <header class="modal-card-head" style="background: linear-gradient(135deg, var(--pastel-blue), var(--pastel-purple));">
                        <p class="modal-card-title">📅 Refeições de ${formatDate(date)}</p>
                        <button class="delete" onclick="this.closest('.modal').remove()"></button>
                    </header>
                    <section class="modal-card-body">
                        ${mealsOnDate.map(food => `
                            <div class="box">
                                <strong>${food.name}</strong>
                                <span class="category-badge badge-${food.category}">
                                    ${getCategoryIcon(food.category)} ${getCategoryName(food.category)}
                                </span>
                                <div class="mt-2">
                                    <span class="tag is-light">🔥 ${food.calories} cal</span>
                                    <span class="tag is-light">📦 ${food.quantity}</span>
                                </div>
                                ${food.notes ? `<p class="mt-2">💭 ${food.notes}</p>` : ''}
                            </div>
                        `).join('')}
                        <div class="has-text-centered mt-4">
                            <strong>Total: ${mealsOnDate.reduce((sum, f) => sum + f.calories, 0)} calorias</strong>
                        </div>
                    </section>
                </div>
            `;
            document.body.appendChild(modal);
        }

        function renderTips() {
            const tipsList = document.getElementById('tipsList');
            tipsList.innerHTML = tips.map(tip => `
                <div class="tip-card">
                    <div class="is-flex is-align-items-center" style="gap: 0.8rem;">
                        <span style="font-size: 1.5rem;">${tip.icon}</span>
                        <div>
                            <strong style="font-size: 0.85rem; color: #666;">${tip.category}</strong>
                            <p style="margin-top: 0.2rem;">${tip.text}</p>
                        </div>
                    </div>
                </div>
            `).join('');
        }

        function updateStats() {
            const today = new Date().toISOString().split('T')[0];
            const todayMeals = foods.filter(f => f.date === today);
            
            document.getElementById('totalMeals').textContent = foods.length;
            document.getElementById('totalCalories').textContent = foods.reduce((sum, f) => sum + f.calories, 0);
            document.getElementById('todayMeals').textContent = todayMeals.length;
            
            // Calcular dias seguidos
            const dates = [...new Set(foods.map(f => f.date))].sort().reverse();
            let streak = 0;
            const todayDate = new Date();
            
            for (let i = 0; i < dates.length; i++) {
                const date = new Date(dates[i] + 'T00:00:00');
                const diffDays = Math.floor((todayDate - date) / (1000 * 60 * 60 * 24));
                
                if (diffDays === i) {
                    streak++;
                } else {
                    break;
                }
            }
            
            document.getElementById('weekStreak').textContent = streak;
        }

        function showNotification(message, type = 'info') {
            const notification = document.createElement('div');
            notification.className = `notification is-${type} is-light`;
            notification.style.cssText = 'position: fixed; top: 20px; right: 20px; z-index: 9999; min-width: 300px; animation: fadeIn 0.3s;';
            notification.innerHTML = `
                <button class="delete" onclick="this.parentElement.remove()"></button>
                ${message}
            `;
            document.body.appendChild(notification);
            
            setTimeout(() => {
                notification.style.animation = 'fadeOut 0.3s';
                setTimeout(() => notification.remove(), 300);
            }, 3000);
        }

        // ========== FUNÇÕES DE EXPORTAÇÃO ==========

        function exportToExcel() {
            if (foods.length === 0) {
                showNotification('Não há dados para exportar!', 'warning');
                return;
            }

            try {
                // Preparar dados para exportação
                const exportData = foods.map(food => ({
                    'Nome': food.name,
                    'Categoria': getCategoryName(food.category),
                    'Calorias': food.calories,
                    'Quantidade': food.quantity,
                    'Data': formatDate(food.date),
                    'Observações': food.notes || '-'
                }));

                // Adicionar estatísticas em uma aba separada
                const stats = [
                    { 'Estatística': 'Total de Refeições', 'Valor': foods.length },
                    { 'Estatística': 'Total de Calorias', 'Valor': foods.reduce((sum, f) => sum + f.calories, 0) },
                    { 'Estatística': 'Refeições Hoje', 'Valor': foods.filter(f => f.date === new Date().toISOString().split('T')[0]).length }
                ];

                // Criar workbook
                const wb = XLSX.utils.book_new();
                
                // Adicionar aba de alimentos
                const ws1 = XLSX.utils.json_to_sheet(exportData);
                XLSX.utils.book_append_sheet(wb, ws1, 'Alimentos');
                
                // Adicionar aba de estatísticas
                const ws2 = XLSX.utils.json_to_sheet(stats);
                XLSX.utils.book_append_sheet(wb, ws2, 'Estatísticas');

                // Gerar arquivo
                const fileName = `FitFood_${new Date().toISOString().split('T')[0]}.xlsx`;
                XLSX.writeFile(wb, fileName);
                
                showNotification('Excel exportado com sucesso!', 'success');
            } catch (error) {
                console.error('Erro ao exportar Excel:', error);
                showNotification('Erro ao exportar Excel!', 'danger');
            }
        }

        function exportToCSV() {
            if (foods.length === 0) {
                showNotification('Não há dados para exportar!', 'warning');
                return;
            }

            try {
                // Cabeçalho do CSV
                let csv = 'Nome,Categoria,Calorias,Quantidade,Data,Observações\n';
                
                // Adicionar dados
                foods.forEach(food => {
                    const row = [
                        `"${food.name}"`,
                        `"${getCategoryName(food.category)}"`,
                        food.calories,
                        `"${food.quantity}"`,
                        formatDate(food.date),
                        `"${food.notes || '-'}"`
                    ].join(',');
                    csv += row + '\n';
                });

                // Adicionar estatísticas no final
                csv += '\n\n--- ESTATÍSTICAS ---\n';
                csv += `Total de Refeições,${foods.length}\n`;
                csv += `Total de Calorias,${foods.reduce((sum, f) => sum + f.calories, 0)}\n`;
                csv += `Refeições Hoje,${foods.filter(f => f.date === new Date().toISOString().split('T')[0]).length}\n`;

                // Criar blob e download
                const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                const link = document.createElement('a');
                const url = URL.createObjectURL(blob);
                
                link.setAttribute('href', url);
                link.setAttribute('download', `FitFood_${new Date().toISOString().split('T')[0]}.csv`);
                link.style.visibility = 'hidden';
                
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                
                showNotification('CSV exportado com sucesso!', 'success');
            } catch (error) {
                console.error('Erro ao exportar CSV:', error);
                showNotification('Erro ao exportar CSV!', 'danger');
            }
        }

        function exportToPDF() {
            if (foods.length === 0) {
                showNotification('Não há dados para exportar!', 'warning');
                return;
            }

            try {
                const { jsPDF } = window.jspdf;
                const doc = new jsPDF();
                
                // Configurações
                const pageWidth = doc.internal.pageSize.getWidth();
                const margin = 20;
                let yPosition = 20;

                // Título
                doc.setFontSize(22);
                doc.setTextColor(99, 179, 148);
                doc.text('FitFood Manager', pageWidth / 2, yPosition, { align: 'center' });
                
                yPosition += 10;
                doc.setFontSize(14);
                doc.setTextColor(100, 100, 100);
                doc.text('Relatório de Alimentação', pageWidth / 2, yPosition, { align: 'center' });
                
                yPosition += 5;
                doc.setFontSize(10);
                doc.text(`Gerado em: ${new Date().toLocaleDateString('pt-BR')}`, pageWidth / 2, yPosition, { align: 'center' });

                // Estatísticas
                yPosition += 15;
                doc.setFontSize(16);
                doc.setTextColor(0, 0, 0);
                doc.text('Estatísticas', margin, yPosition);
                
                yPosition += 8;
                doc.setFontSize(11);
                doc.setTextColor(60, 60, 60);
                
                const stats = [
                    `Total de Refeições: ${foods.length}`,
                    `Total de Calorias: ${foods.reduce((sum, f) => sum + f.calories, 0)} kcal`,
                    `Refeições Hoje: ${foods.filter(f => f.date === new Date().toISOString().split('T')[0]).length}`,
                    `Período: ${foods.length > 0 ? formatDate(foods[foods.length - 1].date) + ' a ' + formatDate(foods[0].date) : '-'}`
                ];

                stats.forEach(stat => {
                    doc.text(stat, margin + 5, yPosition);
                    yPosition += 6;
                });

                // Lista de Alimentos
                yPosition += 10;
                doc.setFontSize(16);
                doc.setTextColor(0, 0, 0);
                doc.text('Alimentos Registrados', margin, yPosition);
                
                yPosition += 8;
                doc.setFontSize(9);

                // Agrupar por data
                const foodsByDate = {};
                foods.forEach(food => {
                    if (!foodsByDate[food.date]) {
                        foodsByDate[food.date] = [];
                    }
                    foodsByDate[food.date].push(food);
                });

                // Ordenar datas
                const sortedDates = Object.keys(foodsByDate).sort().reverse();

                sortedDates.forEach(date => {
                    // Verificar se precisa de nova página
                    if (yPosition > 270) {
                        doc.addPage();
                        yPosition = 20;
                    }

                    // Data
                    doc.setFontSize(12);
                    doc.setTextColor(99, 179, 148);
                    doc.text(`📅 ${formatDate(date)}`, margin, yPosition);
                    yPosition += 6;

                    // Alimentos da data
                    doc.setFontSize(9);
                    doc.setTextColor(60, 60, 60);

                    const dateFoods = foodsByDate[date];
                    const totalCalories = dateFoods.reduce((sum, f) => sum + f.calories, 0);

                    dateFoods.forEach((food, index) => {
                        if (yPosition > 275) {
                            doc.addPage();
                            yPosition = 20;
                        }

                        const categoryEmoji = getCategoryIcon(food.category);
                        const text = `${categoryEmoji} ${food.name} - ${food.calories} kcal - ${food.quantity}`;
                        doc.text(text, margin + 5, yPosition);
                        
                        if (food.notes) {
                            yPosition += 4;
                            doc.setTextColor(120, 120, 120);
                            doc.setFontSize(8);
                            const notes = `   💭 ${food.notes}`;
                            const splitNotes = doc.splitTextToSize(notes, pageWidth - margin * 2 - 10);
                            doc.text(splitNotes, margin + 5, yPosition);
                            doc.setFontSize(9);
                            doc.setTextColor(60, 60, 60);
                        }
                        
                        yPosition += 6;
                    });

                    // Total do dia
                    doc.setFontSize(10);
                    doc.setTextColor(0, 0, 0);
                    doc.text(`Total do dia: ${totalCalories} kcal`, margin + 5, yPosition);
                    yPosition += 10;
                });

                // Rodapé
                const totalPages = doc.internal.getNumberOfPages();
                for (let i = 1; i <= totalPages; i++) {
                    doc.setPage(i);
                    doc.setFontSize(8);
                    doc.setTextColor(150, 150, 150);
                    doc.text(
                        `Página ${i} de ${totalPages}`,
                        pageWidth / 2,
                        doc.internal.pageSize.getHeight() - 10,
                        { align: 'center' }
                    );
                }

                // Salvar PDF
                doc.save(`FitFood_${new Date().toISOString().split('T')[0]}.pdf`);
                
                showNotification('PDF exportado com sucesso!', 'success');
            } catch (error) {
                console.error('Erro ao exportar PDF:', error);
                showNotification('Erro ao exportar PDF! Verifique se as bibliotecas foram carregadas.', 'danger');
            }
        }
    