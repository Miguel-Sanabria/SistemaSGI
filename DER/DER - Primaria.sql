/*
Created		27/02/2019
Modified		12/06/2025
Project		
Model		
Company		
Author		
Version		
Database		Firebird 
*/



Create Domain Estado As Varchar(10);
Create Domain Usuario As Varchar(30);
Create Domain Cambio As Decimal(8,4);
Create Domain Cantidad As Decimal(10,4);
Create Domain Codigo As Decimal(5,0);
Create Domain Descrip_Lar As Varchar(150);
Create Domain Documento As Varchar(20);
Create Domain Fec_Cat As Timestamp;
Create Domain Importe As Double precision;
Create Domain Modulo As Varchar(6);
Create Domain MonCodigo As Varchar(3);
Create Domain Nro_Com As Decimal(10,0);
Create Domain Nro_Fac As Decimal(7,0);
Create Domain Porcentaje As Decimal(5,2);
Create Domain Cod_Car As Varchar(15);
Create Domain Cod_Corto As Decimal(3,0);
Create Domain Descrip_Cor As Varchar(30);



Create Table Usuario  (
	UsuCodigo Varchar(30) NOT NULL,
	legajo Varchar(20) NOT NULL,
	UsuNombre Varchar(30) NOT NULL,
	fecha_cat Timestamp NOT NULL,
 Primary Key (UsuCodigo)
);

Create Table Producto  (
	ProdCodigo Varchar(30) NOT NULL,
	TipProdCodigo Integer NOT NULL,
	ProdNombre Varchar(50) NOT NULL,
	Estado Varchar(10) NOT NULL,
	Stock Double precision,
	HorasCura Integer,
	Usuario Varchar(30),
	FechaCat Timestamp,
 Primary Key (ProdCodigo)
);

Create Table Silo  (
	SiloCodigo Varchar(20) NOT NULL,
	SiloNombre Varchar(20) NOT NULL,
	IP Varchar(20),
	Estado Varchar(10),
	Usuario Varchar(30),
	FechaCat Timestamp,
 Primary Key (SiloCodigo)
);

Create Table TipoProducto  (
	TipProdCodigo Integer NOT NULL,
	TipProdNombre Varchar(20) NOT NULL,
	Usuario Varchar(30),
	FechaCat Timestamp,
 Primary Key (TipProdCodigo)
);

Create Table Entrada2  (
	EntNumero Integer NOT NULL,
	Iten Integer,
	ProdCodigo Varchar(30) NOT NULL,
	Serie Varchar(20) NOT NULL,
	Cantidad Double precision NOT NULL,
	Fecha Date NOT NULL,
	FechaCura Timestamp NOT NULL,
	FechaIngr Timestamp,
	Estado Varchar(10) NOT NULL,
	Usuario Varchar(30),
	FechaCat Timestamp
);

Create Table Entrada1  (
	EntNumero Integer NOT NULL,
	Fecha Date NOT NULL,
	NroCorte Varchar(20) NOT NULL,
	Estado Varchar(20) NOT NULL,
	Comentario Varchar(50),
	FechaCat Timestamp NOT NULL,
	Usuario Varchar(30),
 Primary Key (EntNumero)
);

Create Table Maquina  (
	MaqCodigo Varchar(20) NOT NULL,
	MaqNombre Varchar(30) NOT NULL,
	Usuario Varchar(30),
	FechaCat Timestamp,
 Primary Key (MaqCodigo)
);

Create Table Salida  (
	SalNumero Integer NOT NULL,
	Iten Integer NOT NULL,
	NroRelacion Integer NOT NULL,
	ProdCodigo Varchar(30) NOT NULL,
	Corte Integer NOT NULL,
	Serie Varchar(20) NOT NULL,
	Cantidad Double precision,
	Usuario Varchar(30) NOT NULL,
	FechaCat Timestamp,
	Estado Varchar(10) NOT NULL,
 Primary Key (SalNumero)
);

Create Table RelSiloBlend1  (
	NroRelacion Integer NOT NULL,
	ProdCodigo Varchar(30) NOT NULL,
	SiloCodigo Varchar(20) NOT NULL,
	Corte Integer,
	Estado Char(20),
	FechaCat Timestamp,
	Usuario Varchar(30),
 Primary Key (NroRelacion)
);

Create Table RelSiloBlen2  (
	NroRelacion Integer NOT NULL,
	Iten Integer,
	MaqCodigo Varchar(20) NOT NULL
);








Alter Table Entrada2 add Foreign Key (ProdCodigo) references Producto (ProdCodigo) on update no action on delete no action ;
Alter Table RelSiloBlend1 add Foreign Key (ProdCodigo) references Producto (ProdCodigo) on update no action on delete no action ;
Alter Table Salida add Foreign Key (ProdCodigo) references Producto (ProdCodigo) on update no action on delete no action ;
Alter Table RelSiloBlend1 add Foreign Key (SiloCodigo) references Silo (SiloCodigo) on update no action on delete no action ;
Alter Table Producto add Foreign Key (TipProdCodigo) references TipoProducto (TipProdCodigo) on update no action on delete no action ;
Alter Table Entrada2 add Foreign Key (EntNumero) references Entrada1 (EntNumero) on update no action on delete cascade ;
Alter Table RelSiloBlen2 add Foreign Key (MaqCodigo) references Maquina (MaqCodigo) on update no action on delete no action ;
Alter Table RelSiloBlen2 add Foreign Key (NroRelacion) references RelSiloBlend1 (NroRelacion) on update no action on delete cascade ;
Alter Table Salida add Foreign Key (NroRelacion) references RelSiloBlend1 (NroRelacion) on update no action on delete no action ;


set term ^;
set term ;^

