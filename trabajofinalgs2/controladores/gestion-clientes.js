import {
    seleccionarClientes,
    insertarCliente,
    actualizarCliente,
    eliminarCliente
} from '../modelos/clientes.js';

document.addEventListener('DOMContentLoaded', () => {

    // Elementos del DOM
    const tablaClientesBody = document.getElementById('tablaClientesBody');
    const formCliente = document.getElementById('formCliente');
    const modalClienteLabel = document.getElementById('modalClienteLabel');
    const btnNuevoCliente = document.getElementById('btnNuevoCliente');
    const imagenPreview = document.getElementById('imagenPreview');
   
    const modalCliente = new bootstrap.Modal(document.getElementById('modalCliente'));

    // Estado
    let modo = 'insertar';
    let idActual = null;

    /* ============================================================
     * Alertas modernas
     * ============================================================ */
    const mostrarAlerta = (mensaje, tipo = 'success') => {
        const alertaDiv = document.createElement('div');
        alertaDiv.className = `alert alert-${tipo} shadow rounded-pill position-fixed top-0 end-0 m-3 px-4 py-2`;
        alertaDiv.style.zIndex = '1055';
        alertaDiv.textContent = mensaje;

        document.body.appendChild(alertaDiv);

        setTimeout(() => {
            alertaDiv.classList.add('fade');
            setTimeout(() => alertaDiv.remove(), 300);
        }, 2200);
    };

    /* ============================================================
     * Cargar y mostrar clientes en la tabla
     * ============================================================ */
    const mostrarClientes = async () => {
        const clientes = await seleccionarClientes();
        tablaClientesBody.innerHTML = '';

        if (clientes.length === 0) {
            tablaClientesBody.innerHTML = `
                <tr>
                    <td colspan="7" class="text-center text-muted py-3">
                        No se han registrado clientes
                    </td>
                </tr>`;
            return;
        }

        clientes.forEach(cliente => {
            const fila = document.createElement('tr');
           

            fila.innerHTML = `
                
             
                <td>${cliente.apellido}</td>
                <td>${cliente.nombres}</td>
                <td>${cliente.dni}</td>
                <td>${cliente.telefono}</td>
                <td>${cliente.email}</td>
                <td>${cliente.tipoPersona}</td>

                <td class="text-end">

                    <button class="btn btn-outline-primary btn-sm btn-editar me-2"
                        data-id="${cliente.id}"
                        data-cliente='${JSON.stringify(cliente)}'>
                        <i class="fa-solid fa-pen-to-square"></i>
                    </button>

                    <button class="btn btn-outline-danger btn-sm btn-eliminar"
                        data-id="${cliente.id}"
                        data-nombre="${cliente.apellido}">
                        <i class="fa-solid fa-trash"></i>
                    </button>

                </td>
            `;
            tablaClientesBody.appendChild(fila);
        });
    };

    /* ============================================================
     * Botón: Nuevo Cliente
     * ============================================================ */
    btnNuevoCliente.addEventListener('click', () => {
        modo = 'insertar';
        idActual = null;
        formCliente.reset();
       
        modalClienteLabel.textContent = 'Nuevo Cliente';
        modalCliente.show();
    });

    /* ============================================================
     * Guardar
     * ============================================================ */
    formCliente.addEventListener('submit', async (e) => {
        e.preventDefault();

        const datos = new FormData(formCliente);
        let respuesta;

        try {
            if (modo === 'insertar') {
                respuesta = await insertarCliente(datos);

            } else { 
                respuesta = await actualizarCliente(datos, idActual);
            }

            if (respuesta.success) {
                mostrarAlerta(respuesta.message, 'success');
                modalCliente.hide();
                mostrarClientes();
            } else {
                mostrarAlerta(respuesta.message, 'danger');
            }

        } catch (error) {
            mostrarAlerta('Error de conexión con la API.', 'danger');
        }
    });

    /* ============================================================
     * Acciones: Editar / Eliminar
     * ============================================================ */
    tablaClientesBody.addEventListener('click', async (e) => {

        // --- Editar ---
        if (e.target.closest('.btn-editar')) {
            const btn = e.target.closest('.btn-editar');
            modo = 'actualizar';
            idActual = btn.dataset.id;

            const datosCliente = JSON.parse(btn.dataset.cliente);

            // Rellenar campos
            Object.keys(datosCliente).forEach(key => {
                if (formCliente[key]) formCliente[key].value = datosCliente[key];
            });

            modalClienteLabel.textContent = 'Modificar Cliente';
            modalCliente.show();
        }

        // --- Eliminar ---
        if (e.target.closest('.btn-eliminar')) {
            const btn = e.target.closest('.btn-eliminar');
            const id = btn.dataset.id;
            const nombre = btn.dataset.nombre;

            if (confirm(`¿Eliminar al cliente "${nombre}"?`)) {
                try {
                    const respuesta = await eliminarCliente(id);
                    if (respuesta.success) {
                        mostrarAlerta(respuesta.message, 'success');
                        mostrarClientes();
                    } else {
                        mostrarAlerta(respuesta.message, 'danger');
                    }
                } catch {
                    mostrarAlerta('Error de conexión con la API.', 'danger');
                }
            }
        }
    });

    // Cargar clientes al inicio
    mostrarClientes();
});
