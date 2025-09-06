# Copiar directorio pagina dentro de principal
    una vez copiado cambie el nombre de la carpeta y subcarpetas
    todo nombre de "pagina" cambielo por el nombre del archivo o 
    de la funcion que cumple dicha pagina
    por ejemplo "stock"

## reemplazar el contenido de los archivos por el nombre elegido
    reemplazar pagina por ejemplo con stock
        - reemplazar Fspagina => Stock
        - reemplazar FSPAGINA => STOCK
        - reemplazar fspagina => stock

## DATOS
 ### reeplazar en los archivos el nombre del archivo de la base de datos

 ATENCION: el nombre de las paginas y de los archivos no debe ser el mismo
 
    supongamos que el archivo de la base de datos se llama Articulos
    entonces reemplazar
        - reemplazar Archivo => Articulos
        - reemplazar ARCHIVO => ARTICULOS
        - reemplazar archivo => articulos    

 ### copiar la carpeta firebase/datos/archivo a firebase/datos/xxxxx 
    donde xxxxx es el nuevo nombre de archivo 
    y reemplazar en dicha carpeta el nuevo nombre por ejemplo para articulos    
        - reemplazar Archivo => Articulos
        - reemplazar ARCHIVO => ARTICULOS
        - reemplazar archivo => articulos    

## app.theme

    agregar la importacion del nuevo modulo e incluir dicho modulo

## navigation

    agregar el nuevo acceso a la nueva pagina

## principal-routing.module

    agregar el acceso a la nueva pagina

## pagina-routing.module

    modificar los nuevos accesos y servicios

# FILTROS
    hay 2 formas segun donde se desee ubicar en el componente base (1) o en un nuevo componente (2).

    MUY IMPORTANTE
        nunca se debe realizar un filtro sobre el o los campos que se utilizan para ordenar la lista
        por ejemplo si la lista esta ordenada por el nombre este no puede formar parte del filtro, si se llegara
        a querer que forme parte (como es el caso de la busqueda ) hay que crear en la base de datos un campo que
        contenga esta informacion y utilizarla para el filtro 

 ## 1 METODO de componente base
   #### en el HTML base 
    * agregar el bloque [formGroup] como el de busqueda.

   #### en el TS base
    * si llegara a existir
        import { FormBuilder, FormGroup, FormControl } from '@angular/forms';

        ............
        constructor(
                .....
                private _formBuilder: FormBuilder,  
                .....

    * en la funcion inicializaForm       
        duplicar lo mismo que para busqueda pero cambiando el nombre del correspondiente [formGroup]

    * en ngOnInit
        agregar el bloque
            this.source.addStream({
                (como en de busqueda)  

        modificando el nombre del filtro y del campo que interviene

 ## 2 METODO en componente nuevo
   #### en el HTML nuevo
    agregar el bloque [formGroup]
        si el campo del form del filtro no realiza ninguna accion (como el ejemplo del sidebar)
        entonces dicho bloque lo ponemos en HIDDEN

    si el filtro trabajara ejemplo del sidebar
        entonces agregar un bloque parecido a BLOQUE SELECCION del sidebar

   #### en el TS nuevo
    si se trabaja con un bloque formgroup y no una seleccion como sidebar entonces no hace falta
    la funcion cambiaFiltro. En el caso de ocuparla ajustar segun el tipo de filtro que se desee realizar
    siempre modificando el control del campo del form

 ## BASE DE DATOS (para ambos metodos)
  ### archivo.database.ts
    * en la funcion LISTADO
        agregar la condicion que corresponda al filtro

  ### archivo.model.ts
    * en INTERFACE
        agregar el campo de ingreso de informacion del campo

    * en CLASS
        si el filtro tiene algun campo especial agregarlo en el class y en el constructor

 ## FIRESTORE
    hay que crear un indice por cada filtro.
    . ademas del campo que se busca debe agregarse el campo de orden
        - si un orden puede ser ascendente o descendente entonces se debe
          agregar un indice para ascendente y otro para descendente
        - si el listado que recibe el filtro tiene varios ordenes
          entonces se debera realizar un indice para cada orden.

    EN TODOS LOS CASOS EN EL INDICE PRIMERO DEBE IR EL CAMPO QUE SE BUSCA
    Y LUEGO EL CAMPO DE ORDEN CON EL SENTIDO ASCENDENTE O DESCENDENTE SEGUN CORRESPONDA        
    