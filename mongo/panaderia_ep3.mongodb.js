// panaderia_ep3.mongodb.js
// EP3 - Taller de Base de Datos - Encargos de la panaderia en MongoDB
// ejecutar cada bloque por separado (seleccionar el use + el bloque y darle play)


// 0. LIMPIEZA 
// deja la coleccion vacia para partir de cero
use('panaderia_db');
db.encargos.deleteMany({});


// 1. CREATE 

// carga inicial: 10 encargos (insertMany)
use('panaderia_db');
db.encargos.insertOne({codigo: 'ENC-000', estado: 'pendiente', total: 0, pagado: false, cliente: { nombre: 'Cliente de prueba', telefono: '9-00000000', comuna: 'Puerto Montt' }, etiquetas: [], items: [], fecha_entrega: new Date('2026-11-30')});
db.encargos.deleteOne({codigo: 'ENC-000'});
db.encargos.insertMany([
  {
    codigo: 'ENC-001',
    estado: 'pendiente',
    total: 30500,
    pagado: false,
    cliente: { nombre: 'Ana Soto', telefono: '9-22223333', comuna: 'Puerto Montt' },
    etiquetas: ['cumpleaños', 'retiro_en_local'],
    items: [
      { producto: 'Torta tres leches', cantidad: 1, precio: 28000 },
      { producto: 'Kuchen de manzana', cantidad: 1, precio: 2500 }
    ],
    observacion: 'Escribir Feliz cumpleaños Ana',
    fecha_entrega: new Date('2026-11-28')
  },
  {
    codigo: 'ENC-002',
    estado: 'en_produccion',
    total: 60000,
    pagado: true,
    cliente: { nombre: 'Hotel Reloncaví', telefono: '652-902002', comuna: 'Puerto Montt' },
    etiquetas: ['empresa', 'urgente', 'despacho'],
    items: [
      { producto: 'Marraqueta', cantidad: 200, precio: 200 },
      { producto: 'Croissant', cantidad: 15, precio: 1300 },
      { producto: 'Berlín', cantidad: 1, precio: 500 }
    ],
    fecha_entrega: new Date('2026-11-24')
  },
  {
    codigo: 'ENC-003',
    estado: 'listo',
    total: 25000,
    pagado: false,
    cliente: { nombre: 'Juan Pérez', telefono: '9-11112222', comuna: 'Puerto Varas' },
    etiquetas: ['matrimonio', 'despacho'],
    items: [
      { producto: 'Torta mil hojas', cantidad: 1, precio: 25000 }
    ],
    observacion: 'Entregar antes de las 12:00',
    fecha_entrega: new Date('2026-11-25')
  },
  {
    codigo: 'ENC-004',
    estado: 'entregado',
    total: 9000,
    pagado: true,
    cliente: { nombre: 'Kiosko La Esquina', telefono: '652-904004', comuna: 'Alerce' },
    etiquetas: ['empresa'],
    items: [
      { producto: 'Hallulla', cantidad: 50, precio: 180 }
    ],
    fecha_entrega: new Date('2026-11-20')
  },
  {
    codigo: 'ENC-005',
    estado: 'pendiente',
    total: 44000,
    pagado: false,
    cliente: { nombre: 'Casino Los Andes', telefono: '652-903003', comuna: 'Puerto Montt' },
    etiquetas: ['empresa', 'urgente'],
    items: [
      { producto: 'Empanada de queso', cantidad: 20, precio: 1500 },
      { producto: 'Sopaipilla', cantidad: 40, precio: 300 },
      { producto: 'Café', cantidad: 1, precio: 2000 }
    ],
    fecha_entrega: new Date('2026-11-26')
  },
  {
    codigo: 'ENC-006',
    estado: 'cancelado',
    total: 22000,
    pagado: false,
    cliente: { nombre: 'Rosa Oyarzo', telefono: '9-66667777', comuna: 'Llanquihue' },
    etiquetas: ['cumpleaños'],
    items: [
      { producto: 'Kuchen de manzana', cantidad: 10, precio: 2200 }
    ],
    observacion: 'Cliente cancela por viaje',
    fecha_entrega: new Date('2026-11-23')
  },
  {
    codigo: 'ENC-007',
    estado: 'listo',
    total: 33600,
    pagado: true,
    cliente: { nombre: 'Colegio San Javier', telefono: '652-910010', comuna: 'Puerto Montt' },
    etiquetas: ['empresa', 'evento'],
    items: [
      { producto: 'Alfajor', cantidad: 24, precio: 1000 },
      { producto: 'Galleta de chips', cantidad: 12, precio: 800 }
    ],
    fecha_entrega: new Date('2026-11-25')
  },
  {
    codigo: 'ENC-008',
    estado: 'pendiente',
    total: 56000,
    pagado: false,
    cliente: { nombre: 'Carla Vidal', telefono: '9-82229990', comuna: 'Puerto Varas' },
    etiquetas: ['matrimonio', 'despacho', 'urgente'],
    items: [
      { producto: 'Torta tres leches', cantidad: 2, precio: 28000 }
    ],
    fecha_entrega: new Date('2026-12-05')
  },
  {
    codigo: 'ENC-009',
    estado: 'en_produccion',
    total: 15400,
    pagado: true,
    cliente: { nombre: 'Café Angelmo', telefono: '652-906006', comuna: 'Puerto Montt' },
    etiquetas: ['empresa'],
    items: [
      { producto: 'Chilenito', cantidad: 14, precio: 1100 }
    ],
    fecha_entrega: new Date('2026-11-24')
  },
  {
    codigo: 'ENC-010',
    estado: 'entregado',
    total: 6000,
    pagado: true,
    cliente: { nombre: 'Luis Tapia', telefono: '9-72227778', comuna: 'Alerce' },
    etiquetas: ['retiro_en_local'],
    items: [
      { producto: 'Pan amasado', cantidad: 12, precio: 500 }
    ],
    fecha_entrega: new Date('2026-11-19')
  }
]);



// un encargo nuevo (insertOne)
use('panaderia_db');
db.encargos.insertOne({
  codigo: 'ENC-011',
  estado: 'pendiente',
  total: 20000,
  pagado: false,
  cliente: { nombre: 'Sofía Mancilla', telefono: '9-62225556', comuna: 'Puerto Montt' },
  etiquetas: ['cumpleaños', 'retiro_en_local'],
  items: [
    { producto: 'Brazo de reina', cantidad: 1, precio: 20000 }
  ],
  fecha_entrega: new Date('2026-11-29')
});

// cuantos quedaron
use('panaderia_db');
db.encargos.countDocuments();


//  2. READ 

// todos
use('panaderia_db');
db.encargos.find();


use('panaderia_db');
db.encargos.find({ total: { $gte: 10000, $lte: 30000 } });

use('panaderia_db');
db.encargos.find({ total: { $gte: 15000, $lte: 40000 } });


use('panaderia_db');
db.encargos.find({ etiquetas: { $in: ['cumpleaños', 'matrimonio'] } });


use('panaderia_db');
db.encargos.find({ etiquetas: { $all: ['empresa', 'urgente'] } });

// encargos activos: ni entregados ni cancelados ($nin)
use('panaderia_db');
db.encargos.find({ estado: { $nin: ['entregado', 'cancelado'] } });

// por dato del subdocumento: clientes de Puerto Varas
use('panaderia_db');
db.encargos.find({ 'cliente.comuna': 'Puerto Varas' });


// por dato del arreglo de subdocumentos: encargos que llevan torta tres leches
use('panaderia_db');
db.encargos.find({ 'items.producto': 'Torta tres leches' });

// por cobrar: no pagados o pendientes ($or)
use('panaderia_db');
db.encargos.find({ $or: [{ pagado: false }, { estado: 'pendiente' }] });

// los 5 encargos mas caros, solo codigo, cliente y total (proyeccion, sort, limit)
use('panaderia_db');
db.encargos.find(
  {},
  { _id: 0, codigo: 1, 'cliente.nombre': 1, total: 1 }
).sort({ total: -1 }).limit(5);

// comunas distintas a las que se despacha (distinct)
use('panaderia_db');
db.encargos.distinct('cliente.comuna');


//  3. UPDATE 

// ENC-002 termino de hornearse: cambia el estado ($set)
use('panaderia_db');
db.encargos.updateOne(
  { codigo: 'ENC-002' },
  { $set: { estado: 'listo' } }
);

// ENC-001 agrega 4 marraquetas: sube el total ($inc) y se suma el item
use('panaderia_db');
db.encargos.updateOne(
  { codigo: 'ENC-001' },
  {
    $inc: { total: 800 },
    $push: { items: { producto: 'Marraqueta', cantidad: 4, precio: 200 } }
  }
);

// ENC-003 ya se aviso al cliente: se borra la observacion ($unset)
use('panaderia_db');
db.encargos.updateOne(
  { codigo: 'ENC-003' },
  { $unset: { observacion: '' } }
);

// todos los que estaban listos se entregan y quedan pagados (updateMany)
use('panaderia_db');
db.encargos.updateMany(
  { estado: 'listo' },
  { $set: { estado: 'entregado', pagado: true } }
);

// comprobar los cambios
use('panaderia_db');
db.encargos.find(
  { codigo: { $in: ['ENC-001', 'ENC-002', 'ENC-003', 'ENC-007'] } },
  { _id: 0, codigo: 1, estado: 1, total: 1, pagado: 1, observacion: 1, items: 1 }
);


//  4. DELETE 
// se elimina un encargo puntual (deleteOne)
use('panaderia_db');
db.encargos.deleteOne({ codigo: 'ENC-006' });


use('panaderia_db');
db.encargos.deleteMany({
  estado: 'entregado',
  fecha_entrega: { $lt: new Date('2026-11-21') }
});

// comprobar que quedaron los correctos
use('panaderia_db');
db.encargos.find({}, { _id: 0, codigo: 1, estado: 1, fecha_entrega: 1 }).sort({ codigo: 1 });