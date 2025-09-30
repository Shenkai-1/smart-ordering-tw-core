const setting = (function() {

  return {
    init: function() {
      // call api to get setting from server
      // const settingApiUrl='/api/abp/application-configuration'; 
      const settingApi = function(text, ajaxParams) {
        return abp.ajax($.extend(true, {
          url: abp.appPath + 'api/abp/application-configuration', 
          type: 'GET'
        }, ajaxParams));
      };
      
      settingApi().then(function(result) {

        console.log({ result });
      });
    }
  }
})();

setting.init();