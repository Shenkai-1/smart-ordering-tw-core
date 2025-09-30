let previewTemplate=`<div class="dz-preview dz-file-preview">
<div class="dz-details">
  <div class="dz-thumbnail">
    <img data-dz-thumbnail>
    <span class="dz-nopreview">No preview</span>
    <div class="dz-success-mark"></div>
    <div class="dz-error-mark"></div>
    <div class="dz-error-message"><span data-dz-errormessage></span></div>
    <div class="progress">
      <div class="progress-bar progress-bar-primary" role="progressbar" aria-valuemin="0" aria-valuemax="100" data-dz-uploadprogress></div>
    </div>
  </div>
  <div class="dz-filename" data-dz-name></div>
  <div class="dz-size" data-dz-size></div>
</div>
</div>`;function initial(){var e=document.querySelector(".comment-editor");e&&new Quill(e,{modules:{toolbar:".comment-toolbar"},placeholder:"Product Description",theme:"snow"});let a=document.querySelector("#dropzone-basic");Dropzone.instances&&0<Dropzone.instances.length?Dropzone.instances.find(function(e){return e.element.id===$(a).attr("id")}):a&&new Dropzone(a,{previewTemplate:previewTemplate,parallelUploads:1,maxFilesize:5,acceptedFiles:".jpg,.jpeg,.png,.gif",addRemoveLinks:!0,maxFiles:1});e=$(".select2");e.length&&e.each(function(){var e=$(this);e.wrap('<div class="position-relative"></div>').select2({dropdownParent:e.parent(),placeholder:e.data("placeholder")})})}$(function(){let o=$("#EditProductId");$("#editProductModal").on("show.bs.modal",function(e){initial();var a=o.val(),a=parseInt(a);a&&(async a=>{try{var o=(await(await fetch("/json/Haha/product-list.json")).json()).data.find(e=>e.id===a);if(o){$("#ProductName").val(o.product_name),$("#ProductSku").val(o.sku);var e=o.price?.replace("NT$","")??0,i=($("#ProductPrice").val(e),document.querySelector(".comment-editor")),r=(i&&(new Quill(i,{modules:{toolbar:".comment-toolbar"},placeholder:"Product Description",theme:"snow"}).root.innerHTML=o.product_brand),$("#dropzone-basic"));if(0<r.length){let e=Dropzone.forElement("#dropzone-basic");(e=e||new Dropzone(r,{previewTemplate:previewTemplate,parallelUploads:1,maxFilesize:5,acceptedFiles:".jpg,.jpeg,.png,.gif",addRemoveLinks:!0,maxFiles:1})).removeAllFiles();var l,d={name:o.image,size:12345,type:"image/jpeg"};e.emit("addedfile",d),e.files.push(d),console.log("File added:",e.files),0<e.files.length&&(l="/img/haha-images/"+o.image,console.log(l),e.emit("thumbnail",e.files[0],l),e.emit("complete",e.files[0]))}else console.error("Dropzone element not found")}else console.error("Product not found")}catch(e){console.error("Error loading product data:",e)}})(a)}).on("hidden.bs.modal",function(e){Dropzone.forElement("#dropzone-basic").removeAllFiles(!0),$(".ql-editor").empty(),o.val("")})});